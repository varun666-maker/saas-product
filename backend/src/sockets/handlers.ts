import { Server, Socket } from 'socket.io';
import prisma from '../services/prisma';
import { JobStatus, SenderType } from '@prisma/client';
import { sendNotification } from '../services/notification.service';
import { estimateEtaMinutes, haversineDistanceKm } from '../utils/geo';

export const registerSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    /**
     * User registers their worker or customer details to tie with socket session
     */
    socket.on('register', async (data: { userId: string, role: 'customer' | 'worker' }) => {
      const { userId, role } = data;
      if (!userId) return;

      console.log(`[Socket.io] Registering user ${userId} (${role}) on socket ${socket.id}`);
      socket.join(`user_${userId}`); // Join user-specific room for notifications
      
      if (role === 'worker') {
        try {
          await prisma.worker.update({
            where: { id: userId },
            data: { socketId: socket.id }
          });
        } catch (e) {
          console.error(`Failed to register worker socket:`, e);
        }
      }
    });

    /**
     * Join a room for a specific Job ID (for chat and live tracking)
     */
    socket.on('join_job_room', (data: { jobId: string }) => {
      const { jobId } = data;
      if (!jobId) return;

      socket.join(`job_${jobId}`);
      console.log(`[Socket.io] Socket ${socket.id} joined room job_${jobId}`);
    });

    /**
     * Leave a room for a Job ID
     */
    socket.on('leave_job_room', (data: { jobId: string }) => {
      const { jobId } = data;
      if (!jobId) return;

      socket.leave(`job_${jobId}`);
      console.log(`[Socket.io] Socket ${socket.id} left room job_${jobId}`);
    });

    /**
     * Send a real-time message to a job room and store in DB
     */
    socket.on('send_message', async (data: { 
      jobId: string, 
      sender: 'CUSTOMER' | 'WORKER', 
      text: string 
    }) => {
      const { jobId, sender, text } = data;
      if (!jobId || !sender || !text) return;

      try {
        // Save to Database
        const message = await prisma.chatMessage.create({
          data: {
            jobId,
            sender: sender as SenderType,
            text
          }
        });

        // Broadcast to other clients in the job room
        io.to(`job_${jobId}`).emit('new_message', message);
        console.log(`[Socket.io] Message broadcast in job_${jobId} from ${sender}`);

        // Send push/in-app notification to the other party
        const job = await prisma.job.findUnique({
          where: { id: jobId },
          select: {
            customerId: true,
            workerId: true,
            categoryName: true,
            customer: { select: { name: true } },
            worker: { select: { name: true } }
          }
        });

        if (job) {
          const recipientId = sender === 'CUSTOMER' ? job.workerId : job.customerId;
          const recipientRole = sender === 'CUSTOMER' ? 'WORKER' : 'CUSTOMER';
          const senderName = sender === 'CUSTOMER' ? (job.customer?.name || 'Customer') : (job.worker?.name || 'Worker');
          if (recipientId) {
            await sendNotification(io, {
              userId: recipientId,
              role: recipientRole,
              type: 'CHAT',
              title: `Message from ${senderName}`,
              message: text,
              jobId,
              senderName,
            });
          }
        }
      } catch (error) {
        console.error('Error handling send_message socket event:', error);
      }
    });

    /**
     * Live worker location updates with automatic geofencing status progression
     */
    socket.on('update_location', async (data: { 
      workerId: string, 
      lat: number, 
      lng: number,
      jobId?: string
    }) => {
      const { workerId, lat, lng, jobId } = data;
      if (!workerId || lat === undefined || lng === undefined) return;

      try {
        // Update worker's latest coordinates
        await prisma.worker.update({
          where: { id: workerId },
          data: {
            lastLat: lat,
            lastLng: lng
          }
        });

        if (jobId) {
          const job = await prisma.job.findUnique({
            where: { id: jobId },
            include: { worker: { select: { name: true } } },
          });

          let distanceKm: number | null = null;
          let etaMinutes: number | null = null;

          if (job && job.lat != null && job.lng != null) {
            distanceKm = haversineDistanceKm(lat, lng, job.lat, job.lng);
            etaMinutes = estimateEtaMinutes(distanceKm);

            // Auto-transition straight to WORK_STARTED ("Work In Progress") when within 250m of customer
            if (
              (job.status === JobStatus.ACCEPTED || job.status === JobStatus.ON_THE_WAY) &&
              distanceKm <= 0.25
            ) {
              const updated = await prisma.job.update({
                where: { id: jobId },
                data: {
                  status: JobStatus.WORK_STARTED,
                  currentStep: 3,
                  timeline: { create: { status: 'Work In Progress' } },
                },
              });
              const statusPayload = {
                jobId,
                status: updated.status,
                currentStep: updated.currentStep,
              };
              io.to(`job_${jobId}`).emit('job_status_update', statusPayload);
              io.to(`user_${workerId}`).emit('job_status_update', statusPayload);
              if (job.customerId) {
                io.to(`user_${job.customerId}`).emit('job_status_update', statusPayload);
                await sendNotification(io, {
                  userId: job.customerId,
                  role: 'CUSTOMER',
                  type: 'STATUS_CHANGE',
                  title: 'Professional Arrived — Work In Progress',
                  message: `${job.worker?.name || 'Your pro'} has reached your location and started work.`,
                  jobId,
                });
              }
            } else if (job.status === JobStatus.ACCEPTED) {
              // Auto-transition ACCEPTED -> ON_THE_WAY as soon as live GPS starts streaming
              const updated = await prisma.job.update({
                where: { id: jobId },
                data: {
                  status: JobStatus.ON_THE_WAY,
                  currentStep: 2,
                  timeline: { create: { status: 'Worker En Route' } },
                },
              });
              const statusPayload = {
                jobId,
                status: updated.status,
                currentStep: updated.currentStep,
              };
              io.to(`job_${jobId}`).emit('job_status_update', statusPayload);
              io.to(`user_${workerId}`).emit('job_status_update', statusPayload);
              if (job.customerId) {
                io.to(`user_${job.customerId}`).emit('job_status_update', statusPayload);
                await sendNotification(io, {
                  userId: job.customerId,
                  role: 'CUSTOMER',
                  type: 'STATUS_CHANGE',
                  title: 'Professional On The Way',
                  message: `${job.worker?.name || 'Your pro'} is heading to your home (${distanceKm.toFixed(1)} km away).`,
                  jobId,
                });
              }
            }
          }

          io.to(`job_${jobId}`).emit('location_update', {
            workerId,
            lat,
            lng,
            distanceKm,
            etaMinutes,
          });
        } else {
          io.emit('global_worker_location', { workerId, lat, lng });
        }
      } catch (error) {
        console.error('Error handling update_location socket event:', error);
      }
    });

    /**
     * Worker submits the bill after customer confirms completion.
     * Saves the price to the job and emits 'bill_ready' to the customer.
     */
    socket.on('worker_submit_bill', async (data: {
      jobId: string,
      workerId: string,
      serviceCharge: number,
      visitCharge: number,
      partsAmount: number,
      paymentMethod: string,
      total: number
    }) => {
      const { jobId, workerId, serviceCharge, visitCharge, partsAmount, paymentMethod, total } = data;
      if (!jobId || !workerId) return;

      console.log(`[Socket.io] Worker ${workerId} submitted bill for job ${jobId}: ₹${total}`);

      try {
        // Persist the final price on the job record
        const updatedJob = await prisma.job.update({
          where: { id: jobId },
          data: {
            price: total,
            serviceCharge,
            visitCharge,
            partsAmount,
            paymentMethod
          },
          select: { customerId: true }
        });

        // Emit the bill details to the customer so they can navigate to ConfirmPayment
        const billPayload = {
          jobId,
          serviceCharge,
          visitCharge,
          partsAmount,
          paymentMethod,
          total,
        };
        io.to(`job_${jobId}`).emit('bill_ready', billPayload);
        if (updatedJob.customerId) {
          io.to(`user_${updatedJob.customerId}`).emit('bill_ready', billPayload);
          await sendNotification(io, {
            userId: updatedJob.customerId,
            role: 'CUSTOMER',
            type: 'STATUS_CHANGE',
            title: 'Final Bill Ready',
            message: `Your final bill of ₹${total} is ready. Tap to pay securely.`,
            jobId,
          });
          console.log(`[Socket.io] bill_ready emitted to customer ${updatedJob.customerId}`);
        }
      } catch (error) {
        console.error('Error handling worker_submit_bill socket event:', error);
      }
    });

    /**
     * Handle disconnection
     */
    socket.on('disconnect', async () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
      try {
        // Clear socket ID reference in database for workers
        const worker = await prisma.worker.findFirst({
          where: { socketId: socket.id }
        });

        if (worker) {
          await prisma.worker.update({
            where: { id: worker.id },
            data: { socketId: null }
          });
        }
      } catch (error) {
        console.error('Error cleaning up disconnected socket:', error);
      }
    });
  });
};

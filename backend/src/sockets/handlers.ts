import { Server, Socket } from 'socket.io';
import prisma from '../services/prisma';
import { SenderType } from '@prisma/client';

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
          const senderName = sender === 'CUSTOMER' ? (job.customer?.name || 'Customer') : (job.worker?.name || 'Worker');
          if (recipientId) {
            io.to(`user_${recipientId}`).emit('notification', {
              id: message.id,
              type: 'CHAT',
              title: `Message from ${senderName}`,
              message: text,
              jobId: jobId,
              senderName: senderName,
              createdAt: message.createdAt
            });
            console.log(`[Socket.io] Realtime notification emitted to user_${recipientId}`);
          }
        }
      } catch (error) {
        console.error('Error handling send_message socket event:', error);
      }
    });

    /**
     * Live worker location updates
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
        // Update database
        await prisma.worker.update({
          where: { id: workerId },
          data: {
            lastLat: lat,
            lastLng: lng
          }
        });

        // Broadcast location update
        if (jobId) {
          io.to(`job_${jobId}`).emit('location_update', { lat, lng });
        } else {
          // Broadcast to admin dashboard or generic mapping handlers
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
        if (updatedJob.customerId) {
          io.to(`user_${updatedJob.customerId}`).emit('bill_ready', {
            jobId,
            serviceCharge,
            visitCharge,
            partsAmount,
            paymentMethod,
            total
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

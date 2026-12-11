import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../services/prisma';
import { JobStatus, SenderType } from '@prisma/client';
import { config } from '../config';
import { estimateJobWithAI } from '../services/ai.service';
import { sendNotification } from '../services/notification.service';
import { estimateEtaMinutes, geocodeAddress, haversineDistanceKm } from '../utils/geo';

function saveJobMediaItems(media: unknown): string[] {
  if (!Array.isArray(media)) return [];
  const uploadsDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  return media
    .slice(0, 5)
    .map((item, idx) => {
      if (typeof item !== 'string' || !item) return null;
      const match = item.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        const ext = match[1].includes('png') ? 'png' : 'jpg';
        const fileName = `job_${Date.now()}_${idx}.${ext}`;
        fs.writeFileSync(path.join(uploadsDir, fileName), match[2], 'base64');
        return `/uploads/${fileName}`;
      }
      return item;
    })
    .filter((v): v is string => Boolean(v));
}

export const jobController = {
  /**
   * AI Job Cost, Duration & Worker Earnings Estimation
   * POST /api/jobs/estimate
   */
  async estimateJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryName, description, urgency, address } = req.body;
      if (!categoryName || !description) {
        return res.status(400).json({ success: false, message: 'categoryName and description are required' });
      }
      const estimate = await estimateJobWithAI({
        categoryName,
        description,
        urgency: !!urgency,
        address,
      });
      return res.status(200).json({ success: true, estimate });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Post a new service request (Job)
   * POST /api/jobs
   */
  async postJob(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        categoryId,
        categoryName,
        description,
        price,
        estimatedDuration,
        workerEstimatedEarning,
        address,
        lat,
        lng,
        urgency,
        preferredTime,
        media,
      } = req.body;
      const customerId = req.user?.userId;

      if (!categoryName || !description || !address) {
        return res.status(400).json({ success: false, message: 'Category, description, and address are required' });
      }

      // Check if user is actually a customer
      if (req.user?.role !== 'customer' && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only customers or admins can post jobs' });
      }

      // If posted by admin, customerId or customerName must be provided in body
      let actualCustomerId = customerId;
      if (req.user?.role === 'admin') {
        const { customerId: bodyCustomerId, customerName } = req.body;
        if (bodyCustomerId) {
          actualCustomerId = bodyCustomerId;
        } else if (customerName) {
          // Find or create customer by name
          let customer = await prisma.customer.findFirst({
            where: { name: { equals: customerName.trim(), mode: 'insensitive' } }
          });
          if (!customer) {
            customer = await prisma.customer.create({
              data: {
                name: customerName.trim(),
                phone: `+9199999${Math.floor(10000 + Math.random() * 90000)}` // Random temporary phone
              }
            });
          }
          actualCustomerId = customer.id;
        } else {
          return res.status(400).json({ success: false, message: 'customerId or customerName is required' });
        }
      }

      const parsedPrice = price ? parseFloat(price) : null;
      const computedWorkerEarning = workerEstimatedEarning
        ? parseFloat(workerEstimatedEarning)
        : parsedPrice
          ? Math.max(Math.round(parsedPrice * (1 - config.platformCommissionPercent / 100)), 150)
          : null;

      let resolvedLat = lat ? parseFloat(lat) : null;
      let resolvedLng = lng ? parseFloat(lng) : null;
      const isStaleMumbaiDefault =
        resolvedLat !== null &&
        resolvedLng !== null &&
        Math.abs(resolvedLat - 19.076) < 0.002 &&
        Math.abs(resolvedLng - 72.8777) < 0.002 &&
        !address.toLowerCase().includes('mumbai');

      if (resolvedLat === null || resolvedLng === null || isStaleMumbaiDefault) {
        const geocoded = await geocodeAddress(address);
        if (geocoded) {
          resolvedLat = geocoded.lat;
          resolvedLng = geocoded.lng;
        }
      }

      const job = await prisma.job.create({
        data: {
          categoryId: categoryId ? parseInt(categoryId) : 1,
          categoryName,
          description,
          price: parsedPrice,
          estimatedDuration: estimatedDuration || null,
          workerEstimatedEarning: computedWorkerEarning,
          address,
          lat: resolvedLat,
          lng: resolvedLng,
          urgency: !!urgency,
          preferredTime: preferredTime || null,
          media: saveJobMediaItems(media),
          currentStep: 0,
          status: JobStatus.OPEN,
          customerId: actualCustomerId!,
          timeline: {
            create: {
              status: 'Job Posted'
            }
          }
        },
        include: {
          timeline: true,
          customer: { select: { name: true, phone: true, rating: true } }
        }
      });

      // Fetch all workers matching this category to notify them
      const matchingWorkers = await prisma.worker.findMany({
        where: {
          category: {
            equals: categoryName,
            mode: 'insensitive'
          }
        },
        select: { id: true }
      });

      // Emit real-time new job event & persist notifications for matching workers
      const io = req.app.get('io');
      await Promise.all(
        matchingWorkers.map(async (worker) => {
          if (io) {
            io.to(`user_${worker.id}`).emit('new_job', job);
          }
          await sendNotification(io, {
            userId: worker.id,
            role: 'WORKER',
            type: 'NEW_JOB',
            title: `New ${categoryName} Job!`,
            message: `${description.slice(0, 70)} — Est. earn ₹${computedWorkerEarning || parsedPrice || 650}`,
            jobId: job.id,
          });
        })
      );

      return res.status(201).json({
        success: true,
        message: 'Job request posted successfully',
        job
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch open jobs available for active workers to accept
   * GET /api/jobs/feed
   */
  async getFeedJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;

      // Get worker to match their category
      const worker = await prisma.worker.findUnique({
        where: { id: workerId }
      });

      if (!worker) {
        return res.status(404).json({ success: false, message: 'Worker profile not found' });
      }

      // Fetch open jobs in the worker's category
      const openJobs = await prisma.job.findMany({
        where: {
          status: JobStatus.OPEN,
          categoryName: {
            equals: worker.category,
            mode: 'insensitive'
          },
          NOT: {
            rejectedWorkerIds: {
              has: workerId,
            },
          },
        },
        include: {
          customer: {
            select: {
              name: true,
              phone: true,
              rating: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      const enrichedFeed = openJobs.map((job) => {
        const distanceKm =
          worker.lastLat != null && worker.lastLng != null && job.lat != null && job.lng != null
            ? haversineDistanceKm(worker.lastLat, worker.lastLng, job.lat, job.lng)
            : null;
        const etaMinutes = distanceKm !== null ? estimateEtaMinutes(distanceKm) : null;
        const isLongDistance =
          distanceKm !== null && worker.serviceRadiusKm > 0 && distanceKm > worker.serviceRadiusKm;
        const estEarning =
          job.workerEstimatedEarning ??
          (job.price ? Math.max(Math.round(job.price * (1 - config.platformCommissionPercent / 100)), 150) : 650);

        return {
          ...job,
          distanceKm,
          etaMinutes,
          isLongDistance,
          workerEstimatedEarning: estEarning,
        };
      });

      return res.status(200).json({
        success: true,
        workerRadiusKm: worker.serviceRadiusKm,
        workerLocation:
          worker.lastLat != null && worker.lastLng != null
            ? { lat: worker.lastLat, lng: worker.lastLng }
            : null,
        feed: enrichedFeed,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Accept an open job
   * POST /api/jobs/:id/accept
   */
  async rejectJob(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const workerId = req.user?.userId;
      const { reason } = req.body;

      const job = await prisma.job.findUnique({ where: { id: jobId } });
      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }
      if (job.status !== JobStatus.OPEN) {
        return res.status(400).json({ success: false, message: 'This job is no longer available' });
      }

      await prisma.job.update({
        where: { id: jobId },
        data: {
          rejectedWorkerIds: {
            push: workerId!,
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Job rejected',
        reason: reason || null,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Cancel an active or open customer job
   * POST /api/jobs/:id/cancel
   */
  async cancelJob(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const customerId = req.user?.userId;
      const { reason } = req.body;

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: { worker: true },
      });
      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }
      if (job.customerId !== customerId && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: You are not the customer of this job' });
      }
      if (
        job.status === JobStatus.COMPLETED ||
        job.status === JobStatus.CLOSED ||
        job.status === JobStatus.CANCELLED
      ) {
        return res.status(400).json({ success: false, message: 'This job can no longer be cancelled' });
      }

      const updatedJob = await prisma.job.update({
        where: { id: jobId },
        data: {
          status: JobStatus.CANCELLED,
          currentStep: 0,
          timeline: {
            create: {
              status: reason ? `Job Cancelled — ${reason}` : 'Job Cancelled',
            },
          },
        },
        include: { customer: true, worker: true, timeline: true },
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: updatedJob.status,
          currentStep: updatedJob.currentStep,
        });
      }
      if (updatedJob.workerId) {
        await sendNotification(io, {
          userId: updatedJob.workerId,
          role: 'WORKER',
          type: 'STATUS_CHANGE',
          title: 'Job Cancelled',
          message: `${updatedJob.customer?.name || 'The customer'} cancelled this job.`,
          jobId: updatedJob.id,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Job cancelled successfully',
        job: updatedJob,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Accept an open job
    * POST /api/jobs/:id/accept
   */
  async acceptJob(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const workerId = req.user?.userId;

      // Check if job exists and is open
      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      if (job.status !== JobStatus.OPEN) {
        return res.status(400).json({ success: false, message: 'Job is already accepted or closed' });
      }

      // Check if worker is active / verified
      const worker = await prisma.worker.findUnique({
        where: { id: workerId }
      });

      if (!worker || worker.status !== 'ACTIVE') {
        return res.status(403).json({ success: false, message: 'Only active, KYC-verified workers can accept jobs' });
      }

      const confirmLongDistance = Boolean(req.body?.confirmLongDistance);
      if (
        worker.serviceRadiusKm > 0 &&
        worker.lastLat != null &&
        worker.lastLng != null &&
        job.lat != null &&
        job.lng != null
      ) {
        const distanceKm = haversineDistanceKm(worker.lastLat, worker.lastLng, job.lat, job.lng);
        if (distanceKm > worker.serviceRadiusKm && !confirmLongDistance) {
          return res.status(400).json({
            success: false,
            requiresLongDistanceConfirm: true,
            distanceKm,
            serviceRadiusKm: worker.serviceRadiusKm,
            message: `This order is ${distanceKm.toFixed(1)} km away, outside your ${worker.serviceRadiusKm} km coverage radius. Review route details before accepting.`,
          });
        }
      }

      // Update Job status
      const updatedJob = await prisma.job.update({
        where: { id: jobId },
        data: {
          workerId,
          status: JobStatus.ACCEPTED,
          currentStep: 1,
          timeline: {
            create: {
              status: 'Worker Accepted'
            }
          }
        },
        include: {
          timeline: true,
          worker: true
        }
      });

      // Emit status notification to customer room & persist
      const io = req.app.get('io');
      if (io) {
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: updatedJob.status,
          currentStep: updatedJob.currentStep
        });
      }
      if (updatedJob.customerId) {
        await sendNotification(io, {
          userId: updatedJob.customerId,
          role: 'CUSTOMER',
          type: 'STATUS_CHANGE',
          title: 'Job Accepted',
          message: `${updatedJob.worker?.name || 'A professional'} has accepted your ${updatedJob.categoryName} request.`,
          jobId: updatedJob.id,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Job accepted successfully',
        job: updatedJob
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update ongoing job status steps (En Route -> Started -> Completed)
   * POST /api/jobs/:id/status
   */
  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const { status, price } = req.body; // 'ON_THE_WAY' | 'WORK_STARTED' | 'COMPLETED', price optional
      const workerId = req.user?.userId;

      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      // Ensure authenticated worker is the assignee
      if (job.workerId !== workerId && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: You are not assigned to this job' });
      }

      let nextStep = job.currentStep;
      let timelineStatus = '';

      if (status === 'ON_THE_WAY') {
        nextStep = 2;
        timelineStatus = 'Worker En Route';
      } else if (status === 'WORK_STARTED') {
        nextStep = 3;
        timelineStatus = 'Work In Progress';
      } else if (status === 'PENDING_CUSTOMER_CONFIRMATION') {
        nextStep = 4;
        timelineStatus = 'Awaiting Customer Confirmation';
      } else if (status === 'COMPLETED') {
        nextStep = 5;
        timelineStatus = 'Completed';
      } else {
        return res.status(400).json({ success: false, message: 'Invalid status step' });
      }

      // Transaction updates
      const result = await prisma.$transaction(async (tx) => {
        // 1. Update Job (and optionally its price)
        const updatedJob = await tx.job.update({
          where: { id: jobId },
          data: {
            status: status as JobStatus,
            currentStep: nextStep,
            ...(price !== undefined && { price: parseFloat(price) }),
            timeline: {
              create: {
                status: timelineStatus
              }
            }
          },
          include: {
            timeline: true,
            worker: true,
            customer: true
          }
        });

        return updatedJob;
      });

      // Emit status update notification to customer room & persist
      const io = req.app.get('io');
      if (io) {
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: result.status,
          currentStep: result.currentStep
        });
      }
      if (result.customerId) {
        let msg = `Your job status is now: ${timelineStatus}`;
        if (status === 'ON_THE_WAY') {
          msg = `${result.worker?.name || 'Worker'} is en route to your location.`;
        } else if (status === 'WORK_STARTED') {
          msg = `${result.worker?.name || 'Worker'} has arrived and started work.`;
        } else if (status === 'PENDING_CUSTOMER_CONFIRMATION') {
          msg = `Worker completed work and requested confirmation. Tap to confirm.`;
        }
        await sendNotification(io, {
          userId: result.customerId,
          role: 'CUSTOMER',
          type: 'STATUS_CHANGE',
          title: 'Job Update',
          message: msg,
          jobId: result.id,
        });
      }

      return res.status(200).json({
        success: true,
        message: `Job status updated to ${status}`,
        job: result
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch single job details
   * GET /api/jobs/:id
   */
  async getJobDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: {
          customer: true,
          worker: true,
          timeline: true,
          messages: true
        }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      return res.status(200).json({ success: true, job });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch customer job history
   * GET /api/jobs/customer/history
   */
  async getCustomerJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = req.user?.userId;

      const customerJobs = await prisma.job.findMany({
        where: { customerId },
        include: {
          worker: {
            select: {
              name: true,
              rating: true,
              phone: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.status(200).json({ success: true, history: customerJobs });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch worker job history
   * GET /api/jobs/worker/history
   */
  async getWorkerJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.user?.userId;

      const workerJobs = await prisma.job.findMany({
        where: { workerId },
        include: {
          customer: {
            select: {
              name: true,
              phone: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.status(200).json({ success: true, history: workerJobs });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Customer confirms work is completed — triggers wallet credit for worker
   * POST /api/jobs/:id/confirm
   */
  async confirmCompletion(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const customerId = req.user?.userId;

      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      // Ensure the requesting user is the job's customer or admin
      if (job.customerId !== customerId && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized: You are not the customer of this job' });
      }

      if (job.status !== 'PENDING_CUSTOMER_CONFIRMATION') {
        return res.status(400).json({ success: false, message: 'Job is not awaiting customer confirmation' });
      }

      const result = await prisma.$transaction(async (tx) => {
        // Mark job as COMPLETED (worker will now send the final bill)
        const updatedJob = await tx.job.update({
          where: { id: jobId },
          data: {
            status: JobStatus.COMPLETED,
            currentStep: 5,
            timeline: {
              create: { status: 'Customer Confirmed — Completed' }
            }
          },
          include: {
            timeline: true,
            worker: true,
            customer: true
          }
        });

        // Increment completedJobs count (wallet is credited upon payment verification)
        if (job.workerId) {
          await tx.worker.update({
            where: { id: job.workerId },
            data: { completedJobs: { increment: 1 } }
          });
        }

        return updatedJob;
      });

      // Notify worker so they can send the final bill after completion
      const io = req.app.get('io');
      if (io) {
        if (result.workerId) {
          io.to(`user_${result.workerId}`).emit('customer_confirmed', {
            jobId: result.id,
            message: `Customer confirmed completion. Please send the final bill.`,
          });
        }
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: result.status,
          currentStep: result.currentStep
        });
      }
      if (result.workerId) {
        await sendNotification(io, {
          userId: result.workerId,
          role: 'WORKER',
          type: 'STATUS_CHANGE',
          title: 'Job Completed — Send Final Bill',
          message: `Customer confirmed the work is completed. Send the final bill to collect payment.`,
          jobId: result.id,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Job confirmed as completed. Payment released to worker.',
        job: result
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch job messages history
   * GET /api/jobs/:id/messages
   */
  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;

      const messages = await prisma.chatMessage.findMany({
        where: { jobId },
        orderBy: { createdAt: 'asc' }
      });

      return res.status(200).json({ success: true, messages });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Submit feedback/review for a completed job
   * POST /api/jobs/:id/feedback
   */
  async submitFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const { rating, comment } = req.body;
      const userId = req.user?.userId;

      if (rating === undefined || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5' });
      }

      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      const feedback = await prisma.feedback.create({
        data: {
          jobId,
          rating: parseInt(rating),
          comment: comment || '',
          submittedBy: req.user?.role === 'customer' ? SenderType.CUSTOMER : SenderType.WORKER
        }
      });

      // Recalculate average rating for the worker if feedback is submitted by the customer
      if (req.user?.role === 'customer' && job.workerId) {
        const feedbacks = await prisma.feedback.findMany({
          where: {
            job: { workerId: job.workerId },
            submittedBy: SenderType.CUSTOMER
          }
        });

        const totalRating = feedbacks.reduce((sum, f) => sum + f.rating, 0);
        const avgRating = feedbacks.length > 0 ? parseFloat((totalRating / feedbacks.length).toFixed(2)) : 0;

        await prisma.worker.update({
          where: { id: job.workerId },
          data: { rating: avgRating }
        });
      }

      return res.status(201).json({ success: true, message: 'Feedback submitted successfully', feedback });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Worker confirms payment received (Cash or UPI)
   * POST /api/jobs/:id/pay-confirm
   */
  async confirmPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const workerId = req.user?.userId;

      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      if (job.workerId !== workerId && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      const existingCompleted = await prisma.payment.findFirst({
        where: { jobId, status: 'COMPLETED' },
      });

      const updatedJob = await prisma.$transaction(async (tx) => {
        const closedJob = await tx.job.update({
          where: { id: jobId },
          data: {
            status: JobStatus.CLOSED,
            currentStep: 5,
            timeline: {
              create: {
                status: 'Payment Received — Job Closed'
              }
            }
          },
          include: {
            customer: true,
            worker: true
          }
        });

        if (!existingCompleted && (closedJob.price || 0) > 0) {
          const amount = closedJob.price || 0;
          const txnId = `cash_confirm_${Date.now()}`;
          await tx.payment.create({
            data: {
              jobId,
              amount,
              method: closedJob.paymentMethod || 'Cash',
              status: 'COMPLETED',
              transactionId: txnId,
            },
          });
          if (closedJob.workerId) {
            const workerShare = Math.max(amount - config.platformFeeFlat, 0);
            await tx.wallet.upsert({
              where: { workerId: closedJob.workerId },
              update: {
                balance: { increment: workerShare },
                transactions: {
                  create: {
                    amount: workerShare,
                    type: 'CREDIT',
                    description: `${closedJob.categoryName} (${closedJob.paymentMethod || 'Cash'}) confirmed`,
                  },
                },
              },
              create: {
                workerId: closedJob.workerId,
                balance: workerShare,
                transactions: {
                  create: {
                    amount: workerShare,
                    type: 'CREDIT',
                    description: `${closedJob.categoryName} (${closedJob.paymentMethod || 'Cash'}) confirmed`,
                  },
                },
              },
            });
          }
        }

        return closedJob;
      });

      // Emit socket event to notify customer
      const io = req.app.get('io');
      if (io) {
        if (updatedJob.customerId) {
          io.to(`user_${updatedJob.customerId}`).emit('payment_received', {
            jobId,
            amount: updatedJob.price,
            message: 'Payment received by the professional. The job is closed.'
          });
        }
        // Also broadcast to the job room to guarantee delivery
        io.to(`job_${jobId}`).emit('payment_received', {
          jobId,
          amount: updatedJob.price,
          message: 'Payment received by the professional. The job is closed.'
        });
        // Broadcast state update to job room
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: updatedJob.status,
          currentStep: updatedJob.currentStep
        });
      }
      if (updatedJob.customerId) {
        await sendNotification(io, {
          userId: updatedJob.customerId,
          role: 'CUSTOMER',
          type: 'STATUS_CHANGE',
          title: 'Payment Confirmed',
          message: `₹${updatedJob.price || 0} confirmed for ${updatedJob.categoryName}.`,
          jobId,
        });
      }

      return res.status(200).json({ success: true, message: 'Payment confirmed and job closed', job: updatedJob });
    } catch (error) {
      next(error);
    }
  }
};

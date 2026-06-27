import { Request, Response, NextFunction } from 'express';
import prisma from '../services/prisma';
import { JobStatus, SenderType } from '@prisma/client';

export const jobController = {
  /**
   * Post a new service request (Job)
   * POST /api/jobs
   */
  async postJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId, categoryName, description, price, address, lat, lng, urgency, preferredTime, media } = req.body;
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

      const job = await prisma.job.create({
        data: {
          categoryId: categoryId ? parseInt(categoryId) : 1,
          categoryName,
          description,
          price: price ? parseFloat(price) : null,
          address,
          lat: lat ? parseFloat(lat) : null,
          lng: lng ? parseFloat(lng) : null,
          urgency: !!urgency,
          preferredTime: preferredTime || null,
          media: Array.isArray(media) ? media : [],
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
          timeline: true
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

      // Emit new job notification to matching workers
      const io = req.app.get('io');
      if (io) {
        matchingWorkers.forEach((worker) => {
          io.to(`user_${worker.id}`).emit('notification', {
            id: `newjob-${job.id}-${Date.now()}`,
            type: 'NEW_JOB',
            title: 'New Job Available!',
            message: `A new ${categoryName} job is available in your area. Tap to accept!`,
            jobId: job.id,
            createdAt: new Date()
          });
        });
      }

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
          }
        },
        include: {
          customer: {
            select: {
              name: true,
              rating: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.status(200).json({ success: true, feed: openJobs });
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

      // Emit status notification to customer room
      const io = req.app.get('io');
      if (io) {
        if (updatedJob.customerId) {
          io.to(`user_${updatedJob.customerId}`).emit('notification', {
            id: `accepted-${updatedJob.id}-${Date.now()}`,
            type: 'STATUS_CHANGE',
            title: 'Job Accepted',
            message: `${updatedJob.worker?.name || 'A professional'} has accepted your job request for ${updatedJob.categoryName}.`,
            jobId: updatedJob.id,
            createdAt: new Date()
          });
        }
        // Broadcast state update to job room
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: updatedJob.status,
          currentStep: updatedJob.currentStep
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

      // Emit status update notification to customer room
      const io = req.app.get('io');
      if (io) {
        if (result.customerId) {
          let msg = `Your job status is now: ${timelineStatus}`;
          if (status === 'ON_THE_WAY') {
            msg = `${result.worker?.name || 'Worker'} is en route to your location.`;
          } else if (status === 'WORK_STARTED') {
            msg = `Work has started on your job.`;
          } else if (status === 'PENDING_CUSTOMER_CONFIRMATION') {
            msg = `Worker completed work and requested confirmation. Tap to confirm.`;
          }
          io.to(`user_${result.customerId}`).emit('notification', {
            id: `status-${status}-${result.id}-${Date.now()}`,
            type: 'STATUS_CHANGE',
            title: 'Job Update',
            message: msg,
            jobId: result.id,
            createdAt: new Date()
          });
        }
        // Broadcast state update to job room
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: result.status,
          currentStep: result.currentStep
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
        // Mark job as COMPLETED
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

        // Credit Worker Wallet
        if (job.workerId) {
          const payoutAmount = job.price || 400.0;

          await tx.wallet.update({
            where: { workerId: job.workerId },
            data: {
              balance: { increment: payoutAmount },
              transactions: {
                create: {
                  amount: payoutAmount,
                  type: 'CREDIT',
                  description: `Customer confirmed completion for Job ${job.id}`
                }
              }
            }
          });

          await tx.worker.update({
            where: { id: job.workerId },
            data: { completedJobs: { increment: 1 } }
          });
        }

        return updatedJob;
      });

      // Emit status confirmation notification to worker room
      const io = req.app.get('io');
      if (io) {
        if (result.workerId) {
          // 'customer_confirmed' triggers the worker app to open the billing screen
          io.to(`user_${result.workerId}`).emit('customer_confirmed', {
            jobId: result.id,
            message: `Customer confirmed completion. Please submit the final bill.`,
          });
          // Also send a visible notification
          io.to(`user_${result.workerId}`).emit('notification', {
            id: `confirmed-${result.id}-${Date.now()}`,
            type: 'STATUS_CHANGE',
            title: 'Job Confirmed — Submit Bill',
            message: `Customer confirmed the work. Open the billing screen to submit charges.`,
            jobId: result.id,
            createdAt: new Date()
          });
        }
        // Broadcast state update to job room
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: result.status,
          currentStep: result.currentStep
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

      const updatedJob = await prisma.job.update({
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

      return res.status(200).json({ success: true, message: 'Payment confirmed and job closed', job: updatedJob });
    } catch (error) {
      next(error);
    }
  }
};

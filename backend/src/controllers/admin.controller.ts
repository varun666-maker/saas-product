import { Request, Response, NextFunction } from 'express';
import prisma from '../services/prisma';
import { KycStatus, WorkerStatus } from '@prisma/client';

export const adminController = {
  /**
   * Fetch dashboard analytics and recent activities
   * GET /api/admin/stats
   */
  async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Total active workers (WorkerStatus.ACTIVE)
      const activeWorkers = await prisma.worker.count({
        where: { status: WorkerStatus.ACTIVE }
      });

      // 2. Total customers
      const totalCustomers = await prisma.customer.count();

      // 3. Jobs today (created since midnight today)
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const jobsToday = await prisma.job.count({
        where: {
          createdAt: {
            gte: startOfDay
          }
        }
      });

      // 4. Completed today
      const completedToday = await prisma.job.count({
        where: {
          status: 'COMPLETED',
          updatedAt: {
            gte: startOfDay
          }
        }
      });

      // 5. Revenue today (sum of price of jobs completed today)
      const jobsCompletedToday = await prisma.job.findMany({
        where: {
          status: 'COMPLETED',
          updatedAt: {
            gte: startOfDay
          }
        },
        select: {
          price: true
        }
      });
      const revenueToday = jobsCompletedToday.reduce((acc, job) => acc + (job.price || 0), 0);

      // 6. Avg Response Time (Mock for now)
      const avgResponseTime = "4.2 mins";

      // 7. New workers today
      const newWorkersToday = await prisma.worker.count({
        where: {
          createdAt: {
            gte: startOfDay
          }
        }
      });

      // 8. Growth rate (Mock as 24%)
      const growthRate = "24%";

      // 9. Category Distribution Data
      const jobsByCategory = await prisma.job.groupBy({
        by: ['categoryName'],
        _count: {
          id: true
        }
      });

      // Map categories to Recharts-friendly format
      const colorPalette = ['#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#374151'];
      const categoryData = jobsByCategory.map((item, idx) => ({
        name: item.categoryName,
        value: item._count.id,
        color: colorPalette[idx % colorPalette.length]
      }));

      // 10. Job Trend Data (Jobs created in the last 7 days)
      const jobTrendData = [];
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStart = new Date(d);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(d);
        dayEnd.setHours(23, 59, 59, 999);

        const count = await prisma.job.count({
          where: {
            createdAt: {
              gte: dayStart,
              lte: dayEnd
            }
          }
        });

        jobTrendData.push({
          name: daysOfWeek[d.getDay()],
          jobs: count
        });
      }

      // 11. Recent Activity
      const recentWorkers = await prisma.worker.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, createdAt: true, status: true }
      });

      const recentJobs = await prisma.job.findMany({
        take: 3,
        orderBy: { updatedAt: 'desc' },
        include: {
          worker: { select: { name: true } }
        }
      });

      const recentDisputes = await prisma.dispute.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: {
          job: {
            select: {
              customer: { select: { name: true } }
            }
          }
        }
      });

      const activities: any[] = [];
      
      recentWorkers.forEach(w => {
        activities.push({
          id: `worker-${w.id}`,
          type: 'registration',
          user: w.name,
          action: `registered as a new worker`,
          createdAt: w.createdAt,
          status: w.status === 'PENDING' ? 'pending' : 'success'
        });
      });

      recentJobs.forEach(j => {
        let actionStr = `posted a new job request`;
        let statusVal = 'info';
        if (j.status === 'COMPLETED') {
          actionStr = `completed by ${j.worker?.name || 'Worker'}`;
          statusVal = 'success';
        } else if (j.status === 'ACCEPTED') {
          actionStr = `accepted by ${j.worker?.name || 'Worker'}`;
          statusVal = 'info';
        }

        activities.push({
          id: `job-${j.id}`,
          type: 'job',
          user: `Job #${j.id.slice(-4)}`,
          action: actionStr,
          createdAt: j.updatedAt,
          status: statusVal
        });
      });

      recentDisputes.forEach(d => {
        activities.push({
          id: `dispute-${d.id}`,
          type: 'dispute',
          user: d.job?.customer?.name || 'Customer',
          action: `raised a complaint: "${d.reason}"`,
          createdAt: d.createdAt,
          status: 'warning'
        });
      });

      activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      const recentActivities = activities.slice(0, 5).map(act => {
        const diffMs = new Date().getTime() - new Date(act.createdAt).getTime();
        const diffMins = Math.floor(diffMs / 60000);
        let timeStr = 'Just now';
        if (diffMins > 0 && diffMins < 60) {
          timeStr = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
        } else if (diffMins >= 60) {
          const diffHrs = Math.floor(diffMins / 60);
          timeStr = `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
        }
        return {
          id: act.id,
          type: act.type,
          user: act.user,
          action: act.action,
          time: timeStr,
          status: act.status
        };
      });

      return res.status(200).json({
        success: true,
        stats: {
          activeWorkers,
          totalCustomers,
          jobsToday,
          completedToday,
          revenueToday,
          avgResponseTime,
          newWorkersToday,
          growthRate,
          categoryData,
          jobTrendData,
          recentActivities
        }
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch all workers for management
   * GET /api/admin/workers
   */
  async listWorkers(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;

      if (status && !Object.values(WorkerStatus).includes(String(status) as WorkerStatus)) {
        return res.status(400).json({ success: false, message: 'Status must be PENDING, ACTIVE, or SUSPENDED' });
      }

      const workers = await prisma.worker.findMany({
        where: status ? { status: String(status) as WorkerStatus } : {},
        include: { kycDoc: true },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({ success: true, workers });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Approve or reject a worker KYC document review
   * POST /api/admin/kyc/:id/review
   */
  async reviewKyc(req: Request, res: Response, next: NextFunction) {
    try {
      const kycId = req.params.id;
      const { action } = req.body; // 'APPROVE' | 'REJECT'
      const adminId = req.user?.userId;

      if (!action || !['APPROVE', 'REJECT'].includes(action)) {
        return res.status(400).json({ success: false, message: 'Action (APPROVE or REJECT) is required' });
      }

      const kyc = await prisma.workerKYC.findUnique({
        where: { id: kycId }
      });

      if (!kyc) {
        return res.status(404).json({ success: false, message: 'KYC Document record not found' });
      }

      const nextKycStatus = action === 'APPROVE' ? KycStatus.APPROVED : KycStatus.REJECTED;
      const nextWorkerStatus = action === 'APPROVE' ? WorkerStatus.ACTIVE : WorkerStatus.PENDING;

      const result = await prisma.$transaction(async (tx) => {
        // Update KYC status
        const updatedKyc = await tx.workerKYC.update({
          where: { id: kycId },
          data: {
            status: nextKycStatus,
            reviewedByAdmin: adminId
          }
        });

        // Update Worker status
        await tx.worker.update({
          where: { id: kyc.workerId },
          data: {
            status: nextWorkerStatus
          }
        });

        return updatedKyc;
      });

      return res.status(200).json({
        success: true,
        message: `Worker KYC has been successfully ${action === 'APPROVE' ? 'Approved' : 'Rejected'}`,
        kyc: result
      });
    } catch (error) {
      next(error);
    }
  },

  async listCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const customers = await prisma.customer.findMany({
        include: {
          _count: {
            select: { jobs: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({ success: true, customers });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch disputes log
   * GET /api/admin/disputes
   */
  async listDisputes(req: Request, res: Response, next: NextFunction) {
    try {
      const disputes = await prisma.dispute.findMany({
        include: {
          job: {
            select: {
              categoryName: true,
              customer: { select: { name: true } },
              worker: { select: { name: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({ success: true, disputes });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Resolve an active dispute
   * POST /api/admin/disputes/:id/resolve
   */
  async resolveDispute(req: Request, res: Response, next: NextFunction) {
    try {
      const disputeId = req.params.id;
      const { adminNotes, status = 'RESOLVED' } = req.body;

      if (typeof adminNotes !== 'string' || !adminNotes.trim()) {
        return res.status(400).json({ success: false, message: 'Admin notes/remarks are required to resolve disputes' });
      }
      if (!['PENDING', 'RESOLVED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Status must be PENDING or RESOLVED' });
      }

      const updatedDispute = await prisma.dispute.update({
        where: { id: disputeId },
        data: {
          status: status || 'RESOLVED',
          adminNotes: adminNotes.trim()
        }
      });

      return res.status(200).json({
        success: true,
        message: 'Dispute status updated',
        dispute: updatedDispute
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch suppliers list
   * GET /api/admin/suppliers
   */
  async listSuppliers(req: Request, res: Response, next: NextFunction) {
    try {
      const suppliers = await prisma.supplier.findMany({
        orderBy: { name: 'asc' }
      });
      return res.status(200).json({ success: true, suppliers });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Create a new partner store/supplier
   * POST /api/admin/suppliers
   */
  async addSupplier(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, category, distance, discount, address, phone } = req.body;

      if (!name || !category || discount === undefined || discount === null || discount === '') {
        return res.status(400).json({ success: false, message: 'Name, Category, and Discount are required' });
      }

      const supplier = await prisma.supplier.create({
        data: {
          name: String(name).trim(),
          category: String(category).trim(),
          distance: distance ? String(distance).trim() : 'Not specified',
          discount: String(discount),
          address: address ? String(address).trim() : null,
          phone: phone ? String(phone).trim() : null
        }
      });

      return res.status(201).json({
        success: true,
        message: 'Supplier registered successfully',
        supplier
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update worker status directly (Approve/Suspend)
   * POST /api/admin/workers/:id/status
   */
  async updateWorkerStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const workerId = req.params.id;
      const status = typeof req.body.status === 'string' ? req.body.status.trim().toUpperCase() : '';

      if (!['ACTIVE', 'PENDING', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Valid status is required (ACTIVE, PENDING, SUSPENDED)' });
      }

      const updatedWorker = await prisma.worker.update({
        where: { id: workerId },
        data: { status: status as WorkerStatus }
      });

      return res.status(200).json({
        success: true,
        message: `Worker status updated to ${status}`,
        worker: updatedWorker
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin create a new worker directly
   * POST /api/admin/workers
   */
  async createWorker(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, phone, category, experience, status } = req.body;

      if (!name || !phone || !category) {
        return res.status(400).json({ success: false, message: 'Name, phone, and category are required' });
      }

      const workerStatus = typeof status === 'string' ? status.trim().toUpperCase() : 'ACTIVE';
      const workerExperience = experience === undefined || experience === '' ? 0 : Number(experience);
      if (!Object.values(WorkerStatus).includes(workerStatus as WorkerStatus)) {
        return res.status(400).json({ success: false, message: 'Status must be PENDING, ACTIVE, or SUSPENDED' });
      }
      if (!Number.isInteger(workerExperience) || workerExperience < 0) {
        return res.status(400).json({ success: false, message: 'Experience must be a non-negative whole number' });
      }

      const cleanPhone = String(phone).trim();
      const existingWorker = await prisma.worker.findUnique({ where: { phone: cleanPhone } });
      if (existingWorker) {
        return res.status(400).json({ success: false, message: 'Worker with this phone number already exists' });
      }

      const worker = await prisma.worker.create({
        data: {
          name: String(name).trim(),
          phone: cleanPhone,
          category: String(category).trim(),
          experience: workerExperience,
          status: workerStatus as WorkerStatus,
          wallet: { create: { balance: 0 } }
        },
        include: { wallet: true }
      });

      return res.status(201).json({
        success: true,
        message: 'Worker created successfully',
        worker
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Fetch all jobs for operational management
   * GET /api/admin/jobs
   */
  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const jobs = await prisma.job.findMany({
        include: {
          customer: { select: { name: true, phone: true } },
          worker: { select: { name: true, phone: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({ success: true, jobs });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin assign a worker directly to a job
   * POST /api/admin/jobs/:id/assign
   */
  async assignWorker(req: Request, res: Response, next: NextFunction) {
    try {
      const jobId = req.params.id;
      const { workerId } = req.body;

      if (!workerId) {
        return res.status(400).json({ success: false, message: 'workerId is required' });
      }

      const job = await prisma.job.findUnique({
        where: { id: jobId }
      });
      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      const worker = await prisma.worker.findUnique({
        where: { id: workerId }
      });
      if (!worker) {
        return res.status(404).json({ success: false, message: 'Worker not found' });
      }
      if (worker.status !== WorkerStatus.ACTIVE) {
        return res.status(400).json({ success: false, message: 'Only active workers can be assigned to jobs' });
      }
      if (job.status !== 'OPEN') {
        return res.status(400).json({ success: false, message: 'Only open jobs can be assigned' });
      }

      const updatedJob = await prisma.job.update({
        where: { id: jobId },
        data: {
          workerId,
          status: 'ACCEPTED',
          currentStep: 1,
          timeline: {
            create: {
              status: 'Worker Assigned by Admin'
            }
          }
        },
        include: {
          timeline: true,
          worker: true
        }
      });

      return res.status(200).json({
        success: true,
        message: 'Worker assigned successfully',
        job: updatedJob
      });
    } catch (error) {
      next(error);
    }
  },

  /** Read payment records for the admin ledger. */
  async listPayments(req: Request, res: Response, next: NextFunction) {
    try {
      const payments = await prisma.payment.findMany({
        include: {
          job: {
            select: {
              id: true,
              categoryName: true,
              worker: { select: { id: true, name: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      const wallets = await prisma.wallet.findMany({
        select: { workerId: true, balance: true, worker: { select: { name: true } } },
        orderBy: { updatedAt: 'desc' }
      });
      return res.status(200).json({ success: true, payments, wallets });
    } catch (error) {
      next(error);
    }
  },

  /** Read submitted customer ratings and comments for moderation review. */
  async listFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const feedback = await prisma.feedback.findMany({
        include: {
          job: {
            select: {
              id: true,
              categoryName: true,
              worker: { select: { id: true, name: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json({ success: true, feedback });
    } catch (error) {
      next(error);
    }
  },

  /** Build a read-only activity feed from persisted marketplace records. */
  async listActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const [workers, jobs, disputes, payments] = await Promise.all([
        prisma.worker.findMany({ take: 20, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, createdAt: true, status: true } }),
        prisma.job.findMany({ take: 20, orderBy: { updatedAt: 'desc' }, include: { worker: { select: { name: true } } } }),
        prisma.dispute.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { job: { select: { customer: { select: { name: true } } } } } }),
        prisma.payment.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { job: { select: { id: true, worker: { select: { name: true } } } } } })
      ]);

      const activities = [
        ...workers.map((worker) => ({ id: `worker-${worker.id}`, type: 'registration', user: worker.name, action: 'registered as a worker', createdAt: worker.createdAt })),
        ...jobs.map((job) => ({ id: `job-${job.id}`, type: 'job', user: `Job #${job.id.slice(-6)}`, action: `${job.status.toLowerCase().replaceAll('_', ' ')}${job.worker?.name ? ` with ${job.worker.name}` : ''}`, createdAt: job.updatedAt })),
        ...disputes.map((dispute) => ({ id: `dispute-${dispute.id}`, type: 'dispute', user: dispute.job.customer.name, action: `raised a dispute: ${dispute.reason}`, createdAt: dispute.createdAt })),
        ...payments.map((payment) => ({ id: `payment-${payment.id}`, type: 'payment', user: payment.job.worker?.name || `Job #${payment.job.id.slice(-6)}`, action: `payment ${payment.status.toLowerCase()} (${payment.method})`, createdAt: payment.createdAt }))
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 50).map((activity) => {
        const minutes = Math.max(0, Math.floor((Date.now() - activity.createdAt.getTime()) / 60000));
        const time = minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes} min${minutes === 1 ? '' : 's'} ago` : `${Math.floor(minutes / 60)} hour${Math.floor(minutes / 60) === 1 ? '' : 's'} ago`;
        return { ...activity, time };
      });

      return res.status(200).json({ success: true, activities });
    } catch (error) {
      next(error);
    }
  }
};

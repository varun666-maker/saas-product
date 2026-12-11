import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { JobStatus } from '@prisma/client';
import prisma from '../services/prisma';
import { config } from '../config';
import { sendNotification } from '../services/notification.service';

export const paymentController = {
  /**
   * Create a Razorpay Test Mode order (or Sandbox Test Order if Razorpay keys aren't set yet)
   * POST /api/payments/create-order
   */
  async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { jobId, amount: bodyAmount, method = 'RAZORPAY' } = req.body;
      const customerId = req.user?.userId;

      if (!jobId) {
        return res.status(400).json({ success: false, message: 'jobId is required' });
      }

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: { customer: true, worker: true },
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      if (job.customerId !== customerId && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }

      const totalRupees = Number(bodyAmount || job.price || 0);
      if (totalRupees <= 0) {
        return res.status(400).json({ success: false, message: 'Valid positive amount is required' });
      }

      const amountPaise = Math.round(totalRupees * 100);
      let orderId = `order_sandbox_${Date.now()}`;
      let mode: 'razorpay' | 'sandbox' = 'sandbox';

      if (config.razorpayKeyId && config.razorpayKeySecret) {
        const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: `sc_${job.id.slice(0, 12)}_${Date.now().toString().slice(-6)}`,
            notes: {
              jobId: job.id,
              category: job.categoryName,
            },
          }),
        });

        const rzpData: any = await rzpRes.json();
        if (!rzpRes.ok || !rzpData?.id) {
          return res.status(502).json({
            success: false,
            message: rzpData?.error?.description || 'Failed to create Razorpay order',
          });
        }

        orderId = rzpData.id;
        mode = 'razorpay';
      }

      const payment = await prisma.payment.create({
        data: {
          jobId: job.id,
          amount: totalRupees,
          method: String(method),
          status: 'PENDING',
          gatewayOrderId: orderId,
        },
      });

      return res.status(201).json({
        success: true,
        mode,
        keyId: config.razorpayKeyId || 'rzp_test_sandbox',
        orderId,
        amount: amountPaise,
        amountRupees: totalRupees,
        currency: 'INR',
        paymentId: payment.id,
        prefill: {
          name: job.customer?.name || 'Service Connect Customer',
          contact: job.customer?.phone || '',
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Verify Razorpay signature (or Sandbox payment) and settle worker wallet + close job
   * POST /api/payments/verify
   */
  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        jobId,
        orderId,
        razorpayPaymentId,
        razorpaySignature,
        method = 'UPI',
      } = req.body;

      if (!jobId || !orderId) {
        return res.status(400).json({ success: false, message: 'jobId and orderId are required' });
      }

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: { customer: true, worker: true },
      });

      if (!job) {
        return res.status(404).json({ success: false, message: 'Job not found' });
      }

      const isSandboxOrder = String(orderId).startsWith('order_sandbox_');
      if (!isSandboxOrder && config.razorpayKeySecret) {
        const expected = crypto
          .createHmac('sha256', config.razorpayKeySecret)
          .update(`${orderId}|${razorpayPaymentId}`)
          .digest('hex');

        if (expected !== razorpaySignature) {
          await prisma.payment.updateMany({
            where: { gatewayOrderId: orderId },
            data: { status: 'FAILED' },
          });
          return res.status(400).json({ success: false, message: 'Invalid Razorpay payment signature' });
        }
      }

      const existingCompleted = await prisma.payment.findFirst({
        where: { jobId, status: 'COMPLETED' },
      });

      const finalPaymentId = razorpayPaymentId || `pay_test_${Date.now()}`;
      const amount = job.price || 0;

      const updatedJob = await prisma.$transaction(async (tx) => {
        const pendingRecord = await tx.payment.findFirst({
          where: { gatewayOrderId: orderId },
        });

        if (pendingRecord) {
          await tx.payment.update({
            where: { id: pendingRecord.id },
            data: {
              status: 'COMPLETED',
              method: String(method),
              gatewayPaymentId: finalPaymentId,
              gatewaySignature: razorpaySignature || 'sandbox_verified',
              transactionId: finalPaymentId,
            },
          });
        } else {
          await tx.payment.create({
            data: {
              jobId,
              amount,
              method: String(method),
              status: 'COMPLETED',
              gatewayOrderId: orderId,
              gatewayPaymentId: finalPaymentId,
              gatewaySignature: razorpaySignature || 'sandbox_verified',
              transactionId: finalPaymentId,
            },
          });
        }

        const closedJob = await tx.job.update({
          where: { id: jobId },
          data: {
            status: JobStatus.CLOSED,
            paymentMethod: String(method),
            currentStep: 5,
            timeline: {
              create: { status: `Payment Verified (${method}) — Job Closed` },
            },
          },
          include: { customer: true, worker: true, timeline: true },
        });

        // Credit worker wallet once (net after flat platform fee)
        if (job.workerId && !existingCompleted && amount > 0) {
          const workerShare = Math.max(amount - config.platformFeeFlat, 0);
          await tx.wallet.upsert({
            where: { workerId: job.workerId },
            update: {
              balance: { increment: workerShare },
              transactions: {
                create: {
                  amount: workerShare,
                  type: 'CREDIT',
                  description: `${job.categoryName} payment (${method}) • Ref ${finalPaymentId.slice(-6)}`,
                },
              },
            },
            create: {
              workerId: job.workerId,
              balance: workerShare,
              transactions: {
                create: {
                  amount: workerShare,
                  type: 'CREDIT',
                  description: `${job.categoryName} payment (${method}) • Ref ${finalPaymentId.slice(-6)}`,
                },
              },
            },
          });
        }

        return closedJob;
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`job_${jobId}`).emit('payment_received', {
          jobId,
          amount: updatedJob.price,
          method,
          paymentId: finalPaymentId,
          message: 'Payment verified successfully.',
        });
        io.to(`job_${jobId}`).emit('job_status_update', {
          jobId,
          status: updatedJob.status,
          currentStep: updatedJob.currentStep,
        });
      }

      if (updatedJob.customerId) {
        await sendNotification(io, {
          userId: updatedJob.customerId,
          role: 'CUSTOMER',
          type: 'STATUS_CHANGE',
          title: 'Payment Successful',
          message: `₹${amount} paid via ${method} for ${updatedJob.categoryName}. Thank you for using Service Connect!`,
          jobId,
        });
      }

      if (updatedJob.workerId) {
        const net = Math.max(amount - config.platformFeeFlat, 0);
        await sendNotification(io, {
          userId: updatedJob.workerId,
          role: 'WORKER',
          type: 'STATUS_CHANGE',
          title: 'Payment Credited!',
          message: `₹${net} has been credited to your wallet for ${updatedJob.categoryName}.`,
          jobId,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Payment verified and job closed',
        paymentId: finalPaymentId,
        job: updatedJob,
      });
    } catch (error) {
      next(error);
    }
  },
};

import { Request, Response, NextFunction } from 'express';
import prisma from '../services/prisma';

export const customerController = {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = req.user?.userId;

      const customer = await prisma.customer.findUnique({
        where: { id: customerId },
        include: {
          _count: {
            select: { jobs: true }
          }
        }
      });

      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }

      return res.status(200).json({ success: true, customer });
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const customerId = req.user?.userId;
      const { name, profilePic, location } = req.body;

      const updatedCustomer = await prisma.customer.update({
        where: { id: customerId },
        data: {
          name,
          profilePic,
          location
        }
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        customer: updatedCustomer
      });
    } catch (error) {
      next(error);
    }
  },

  async listCategoryWorkers(req: Request, res: Response, next: NextFunction) {
    try {
      const { category } = req.query;

      const workers = await prisma.worker.findMany({
        where: {
          status: 'ACTIVE',
          category: category ? String(category) : undefined
        },
        select: {
          id: true,
          name: true,
          rating: true,
          completedJobs: true,
          experience: true,
          category: true,
          profilePic: true
        }
      });

      return res.status(200).json({ success: true, workers });
    } catch (error) {
      next(error);
    }
  }
};

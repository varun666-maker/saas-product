import { Request, Response, NextFunction } from 'express';
import { SenderType } from '@prisma/client';
import prisma from '../services/prisma';

function resolveRole(role?: string): SenderType {
  return role === 'worker' ? SenderType.WORKER : SenderType.CUSTOMER;
}

export const notificationController = {
  /**
   * List persisted notifications for the authenticated user
   * GET /api/notifications
   */
  async listNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const role = resolveRole(req.user?.role);

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const notifications = await prisma.notification.findMany({
        where: { userId, role },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      const unreadCount = notifications.filter((n) => !n.read).length;

      return res.status(200).json({
        success: true,
        notifications,
        unreadCount,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Mark all notifications as read
   * POST /api/notifications/read-all
   */
  async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const role = resolveRole(req.user?.role);
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      await prisma.notification.updateMany({
        where: { userId, role, read: false },
        data: { read: true },
      });

      return res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Mark a single notification as read
   * PATCH /api/notifications/:id/read
   */
  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      await prisma.notification.updateMany({
        where: { id, userId },
        data: { read: true },
      });

      return res.status(200).json({ success: true });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Clear all notifications for the user
   * DELETE /api/notifications
   */
  async clearAll(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const role = resolveRole(req.user?.role);
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      await prisma.notification.deleteMany({
        where: { userId, role },
      });

      return res.status(200).json({ success: true, message: 'Notifications cleared' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Save Expo Push Token for background/lock-screen notifications
   * POST /api/notifications/push-token
   */
  async registerPushToken(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const role = req.user?.role;
      const { token } = req.body;

      if (!userId || !token) {
        return res.status(400).json({ success: false, message: 'Push token is required' });
      }

      if (role === 'worker') {
        await prisma.worker.update({
          where: { id: userId },
          data: { expoPushToken: token },
        });
      } else if (role === 'customer') {
        await prisma.customer.update({
          where: { id: userId },
          data: { expoPushToken: token },
        });
      }

      return res.status(200).json({ success: true, message: 'Push token saved' });
    } catch (error) {
      next(error);
    }
  },
};

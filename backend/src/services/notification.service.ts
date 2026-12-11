import { Server } from 'socket.io';
import { SenderType } from '@prisma/client';
import prisma from './prisma';

export interface NotificationPayload {
  userId: string;
  role: 'CUSTOMER' | 'WORKER';
  type?: string;
  title: string;
  message: string;
  jobId?: string;
  senderName?: string;
}

/**
 * Persists a notification to PostgreSQL, emits it in real time via Socket.IO,
 * and forwards to Expo Push Service when the recipient has a registered push token.
 */
export async function sendNotification(io: Server | undefined, payload: NotificationPayload) {
  const {
    userId,
    role,
    type = 'STATUS_CHANGE',
    title,
    message,
    jobId,
    senderName,
  } = payload;

  if (!userId) return null;

  try {
    const saved = await prisma.notification.create({
      data: {
        userId,
        role: role as SenderType,
        type,
        title,
        message,
        jobId: jobId || null,
        senderName: senderName || null,
      },
    });

    if (io) {
      io.to(`user_${userId}`).emit('notification', {
        id: saved.id,
        type: saved.type,
        title: saved.title,
        message: saved.message,
        jobId: saved.jobId,
        senderName: saved.senderName,
        read: saved.read,
        createdAt: saved.createdAt,
      });
    }

    // Best-effort Expo Push notification for background/locked devices
    try {
      let pushToken: string | null = null;
      if (role === 'CUSTOMER') {
        const c = await prisma.customer.findUnique({
          where: { id: userId },
          select: { expoPushToken: true },
        });
        pushToken = c?.expoPushToken || null;
      } else {
        const w = await prisma.worker.findUnique({
          where: { id: userId },
          select: { expoPushToken: true },
        });
        pushToken = w?.expoPushToken || null;
      }

      if (pushToken && pushToken.startsWith('ExponentPushToken[')) {
        await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: pushToken,
            sound: 'default',
            title,
            body: message,
            data: { jobId, type, notificationId: saved.id },
          }),
        });
      }
    } catch (pushErr) {
      console.warn('[NotificationService] Expo push skipped:', pushErr);
    }

    return saved;
  } catch (error) {
    console.error('[NotificationService] Failed to persist notification:', error);
    return null;
  }
}

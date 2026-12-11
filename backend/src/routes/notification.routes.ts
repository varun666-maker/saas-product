import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/', notificationController.listNotifications);
router.post('/read-all', notificationController.markAllRead);
router.patch('/:id/read', notificationController.markAsRead);
router.delete('/', notificationController.clearAll);
router.post('/push-token', notificationController.registerPushToken);

export default router;

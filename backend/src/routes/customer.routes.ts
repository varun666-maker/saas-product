import { Router } from 'express';
import { customerController } from '../controllers/customer.controller';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth to all customer endpoints
router.use(authenticateToken);
router.use(requireRole(['customer']));

router.get('/profile', customerController.getProfile);
router.put('/profile', customerController.updateProfile);
router.get('/workers', customerController.listCategoryWorkers);

export default router;

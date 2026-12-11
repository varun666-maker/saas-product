import { Router } from 'express';
import { workerController } from '../controllers/worker.controller';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all worker endpoints
router.use(authenticateToken);
router.use(requireRole(['worker']));

router.get('/profile', workerController.getProfile);
router.put('/profile', workerController.updateProfile);
router.post('/availability', workerController.toggleAvailability);
router.post('/kyc', workerController.uploadKyc);
router.get('/wallet', workerController.getWallet);
router.post('/wallet/withdraw', workerController.withdrawWallet);
router.post('/location', workerController.updateLocation);
router.get('/suppliers', workerController.listSuppliers);
router.get('/nearby-stores', workerController.getNearbyStores);
router.get('/insights', workerController.getInsights);

export default router;

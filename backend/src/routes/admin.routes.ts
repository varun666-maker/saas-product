import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth and admin role requirements to all admin routes
router.use(authenticateToken);
router.use(requireRole(['admin']));

router.get('/stats', adminController.getDashboardStats);
router.get('/workers', adminController.listWorkers);
router.post('/workers', adminController.createWorker);
router.post('/workers/:id/status', adminController.updateWorkerStatus);
router.get('/jobs', adminController.listJobs);
router.post('/jobs/:id/assign', adminController.assignWorker);
router.post('/kyc/:id/review', adminController.reviewKyc);
router.get('/customers', adminController.listCustomers);
router.get('/disputes', adminController.listDisputes);
router.post('/disputes/:id/resolve', adminController.resolveDispute);
router.get('/suppliers', adminController.listSuppliers);
router.post('/suppliers', adminController.addSupplier);
router.get('/payments', adminController.listPayments);
router.get('/feedback', adminController.listFeedback);
router.get('/activity', adminController.listActivity);

export default router;

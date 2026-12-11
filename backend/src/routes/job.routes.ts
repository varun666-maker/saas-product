import { Router } from 'express';
import { jobController } from '../controllers/job.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth to all job endpoints
router.use(authenticateToken);

router.post('/estimate', jobController.estimateJob);
router.post('/', jobController.postJob);
router.get('/feed', jobController.getFeedJobs);
router.post('/:id/accept', jobController.acceptJob);
router.post('/:id/reject', jobController.rejectJob);
router.post('/:id/cancel', jobController.cancelJob);
router.post('/:id/status', jobController.updateStatus);
router.post('/:id/confirm', jobController.confirmCompletion);
router.post('/:id/feedback', jobController.submitFeedback);
router.post('/:id/pay-confirm', jobController.confirmPayment);
router.get('/:id/messages', jobController.getMessages);
router.get('/customer/history', jobController.getCustomerJobs);
router.get('/worker/history', jobController.getWorkerJobs);
router.get('/:id', jobController.getJobDetails);

export default router;

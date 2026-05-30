import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getPendingFees, createPaymentOrder, verifyPayment } from '../controllers/paymentController';

const router = Router();

router.use(authenticateToken);

router.get('/fees', requireRole(['PARENT', 'STUDENT']), getPendingFees);
router.post('/create-order', requireRole(['PARENT', 'STUDENT']), createPaymentOrder);
router.post('/verify', requireRole(['PARENT', 'STUDENT']), verifyPayment);

export default router;

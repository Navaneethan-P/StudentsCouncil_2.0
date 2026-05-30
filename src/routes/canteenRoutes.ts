import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getCanteenItems, addCanteenItem, toggleCanteenStatus, deleteCanteenItem } from '../controllers/canteenController';

const router = Router();

router.use(authenticateToken);

router.get('/items', getCanteenItems);
router.post('/items', requireRole(['CANTEEN', 'ADMIN']), addCanteenItem);
router.delete('/items/:id', requireRole(['CANTEEN', 'ADMIN']), deleteCanteenItem);
router.post('/toggle-status', requireRole(['CANTEEN', 'ADMIN']), toggleCanteenStatus);

export default router;

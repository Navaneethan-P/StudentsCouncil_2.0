import { Router } from 'express';
import { authenticateToken, requireRole, isCanteen } from '../middleware/auth';
import { getCanteenItems, addCanteenItem, toggleCanteenStatus } from '../controllers/canteenController';

const router = Router();

router.use(authenticateToken);

// All users can see canteen menu
router.get('/items', getCanteenItems);

// Only Canteen staff can manage inventory
router.post('/items', isCanteen, addCanteenItem);
router.post('/status', isCanteen, toggleCanteenStatus);

export default router;

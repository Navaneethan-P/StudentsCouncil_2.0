import { Router } from 'express';
import { createUser, getAllUsers, getAdminStats, getHodStaff, getParentChildrenInfo } from '../controllers/userController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', requireRole(['ADMIN']), createUser);
router.get('/', requireRole(['ADMIN']), getAllUsers);

router.get('/admin/stats', requireRole(['ADMIN']), getAdminStats);
router.get('/hod/staff', requireRole(['HOD']), getHodStaff);
router.get('/parent/children', requireRole(['PARENT']), getParentChildrenInfo);

export default router;

import { Router } from 'express';
import { createUser, getAllUsers } from '../controllers/userController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Protect all user routes with authenticateToken
router.use(authenticateToken);

// Only ADMIN can create users and list all users
router.post('/', requireRole(['ADMIN']), createUser);
router.get('/', requireRole(['ADMIN']), getAllUsers);

export default router;

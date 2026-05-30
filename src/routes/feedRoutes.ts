import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getPosts, createPost } from '../controllers/feedController';

const router = Router();

router.use(authenticateToken);

// All users can view their relevant feed
router.get('/', getPosts);

// Only Admin, HOD, and Teacher can post
router.post('/', requireRole(['ADMIN', 'HOD', 'TEACHER']), createPost);

export default router;

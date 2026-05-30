import { Router } from 'express';
import { createAssignment, getAssignments } from '../controllers/assignmentController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', requireRole(['TEACHER', 'ADMIN']), createAssignment);
router.get('/', getAssignments);

export default router;

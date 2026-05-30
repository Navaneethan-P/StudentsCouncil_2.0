import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getAssignments, submitAssignment } from '../controllers/assignmentController';

const router = Router();

router.use(authenticateToken);

router.get('/', requireRole(['STUDENT', 'TEACHER']), getAssignments);
router.post('/submit', requireRole(['STUDENT']), submitAssignment);

export default router;

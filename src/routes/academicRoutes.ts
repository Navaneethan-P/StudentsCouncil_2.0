import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { getSemesterResults, getTimetable, publishMarks, getTeacherStudents, submitBatchAttendance, getStudentStats } from '../controllers/academicController';

const router = Router();

router.use(authenticateToken);

// Students and Parents can view marks
router.get('/marks', requireRole(['STUDENT', 'PARENT']), getSemesterResults);
router.get('/timetable', requireRole(['STUDENT', 'TEACHER', 'HOD']), getTimetable);
router.get('/student/stats', requireRole(['STUDENT']), getStudentStats);

// HODs and Teachers can publish marks
router.post('/marks/publish', requireRole(['HOD', 'TEACHER']), publishMarks);

// Teacher endpoints
router.get('/teacher/students', requireRole(['TEACHER']), getTeacherStudents);
router.post('/attendance/batch', requireRole(['TEACHER']), submitBatchAttendance);

export default router;

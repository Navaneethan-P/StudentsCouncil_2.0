import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAssignments = async (req: Request, res: Response) => {
  try {
    const userRole = req.user!.role;
    const userId = req.user!.id;

    if (userRole === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({ where: { userId } });
      if (!student) return res.status(404).json({ error: 'Profile not found' });

      const assignments = await prisma.assignment.findMany({
        where: { department: student.department, year: student.year, section: student.section },
        include: { submissions: { where: { studentId: student.id } } }
      });
      return res.json(assignments);
    }
    res.status(403).json({ error: 'Unauthorized' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const submitAssignment = async (req: Request, res: Response) => {
  try {
    const { assignmentId, fileUrl } = req.body;
    const student = await prisma.studentProfile.findUnique({ where: { userId: req.user!.id } });
    
    if (!student) return res.status(404).json({ error: 'Student profile not found' });

    const submission = await prisma.assignmentSubmission.create({
      data: {
        assignmentId,
        studentId: student.id,
        fileUrl
      }
    });

    res.json(submission);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit assignment' });
  }
};

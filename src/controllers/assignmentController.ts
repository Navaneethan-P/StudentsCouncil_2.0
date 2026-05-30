import { Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

// Teacher creates an assignment
export const createAssignment = async (req: AuthRequest, res: Response) => {
  const { title, description, dueDate, department, year, section } = req.body;

  try {
    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        department,
        year,
        section,
      },
    });

    res.status(201).json({ message: 'Assignment created', assignment });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error.' });
  }
};

// Students get their assignments
export const getAssignments = async (req: AuthRequest, res: Response) => {
  try {
    const assignments = await prisma.assignment.findMany({
      orderBy: { dueDate: 'asc' },
    });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error.' });
  }
};

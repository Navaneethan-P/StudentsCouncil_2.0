import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

// Only ADMIN can create users
export const createUser = async (req: AuthRequest, res: Response) => {
  const { email, password, role, firstName, lastName, phone } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        firstName,
        lastName,
        phone,
      },
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
      }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

// Get all users (Admin only)
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      }
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

export const getAdminStats = async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    res.json({
      totalUsers,
      systemHealth: "99.9%"
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

export const getHodStaff = async (req: AuthRequest, res: Response) => {
  try {
    const hod = await prisma.hodProfile.findUnique({ where: { userId: req.user!.id } });
    if (!hod) return res.status(404).json({ error: 'HOD profile not found' });

    const staff = await prisma.teacherProfile.findMany({
      where: { department: hod.department },
      include: { user: { select: { firstName: true, lastName: true, email: true } } }
    });

    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch HOD staff' });
  }
};

export const getParentChildrenInfo = async (req: AuthRequest, res: Response) => {
  try {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: req.user!.id },
      include: {
        children: {
          include: {
            user: { select: { firstName: true, lastName: true } },
            fees: { where: { status: 'PENDING' } },
            semesterResults: { orderBy: { semester: 'desc' }, take: 1 },
            attendances: true
          }
        }
      }
    });

    if (!parent) return res.status(404).json({ error: 'Parent profile not found' });

    const processedChildren = parent.children.map(child => {
      const totalDays = child.attendances.length;
      const presentDays = child.attendances.filter(a => a.status === 'PRESENT').length;
      const attendancePercentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(0) : 0;
      
      return {
        id: child.id,
        name: `${child.user.firstName} ${child.user.lastName}`,
        department: child.department,
        attendancePercentage,
        pendingFees: child.fees,
        latestResult: child.semesterResults[0] || null
      };
    });

    res.json(processedChildren);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch children info' });
  }
};

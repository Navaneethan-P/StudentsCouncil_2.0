import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getPosts = async (req: Request, res: Response) => {
  try {
    const userRole = req.user!.role;
    
    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { category: 'PUBLIC' },
          { 
            category: 'PRIVATE',
            targetRole: userRole 
          }
        ]
      },
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { firstName: true, lastName: true, role: true }
        }
      }
    });
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const createPost = async (req: Request, res: Response) => {
  try {
    const { title, content, category, targetRole, targetDept } = req.body;
    
    const post = await prisma.post.create({
      data: {
        title,
        content,
        category,
        targetRole,
        targetDept,
        authorId: req.user!.id
      }
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
};

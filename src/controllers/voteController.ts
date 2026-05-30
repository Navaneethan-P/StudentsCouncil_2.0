import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getActiveCampaigns = async (req: Request, res: Response) => {
  try {
    const userRole = req.user!.role;
    
    const campaigns = await prisma.voteCampaign.findMany({
      where: {
        isActive: true,
        targetRole: userRole,
        endDate: { gt: new Date() }
      },
      include: {
        candidates: true
      }
    });

    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const castVote = async (req: Request, res: Response) => {
  try {
    const { campaignId, candidateId } = req.body;
    
    // Check if already voted
    const existingVote = await prisma.voteCast.findUnique({
      where: {
        campaignId_voterId: {
          campaignId,
          voterId: req.user!.id
        }
      }
    });

    if (existingVote) {
      return res.status(400).json({ error: 'You have already voted in this campaign' });
    }

    const vote = await prisma.voteCast.create({
      data: {
        campaignId,
        candidateId,
        voterId: req.user!.id
      }
    });

    res.json({ message: 'Vote cast successfully', vote });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cast vote' });
  }
};

export const createCampaign = async (req: Request, res: Response) => {
  try {
    const { title, description, targetRole, endDate, candidates } = req.body;
    
    const campaign = await prisma.voteCampaign.create({
      data: {
        title,
        description,
        targetRole,
        startDate: new Date(),
        endDate: new Date(endDate),
        candidates: {
          create: candidates
        }
      },
      include: { candidates: true }
    });

    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create campaign' });
  }
};

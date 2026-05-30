import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Server } from 'socket.io';

const prisma = new PrismaClient();

export const getCanteenItems = async (req: Request, res: Response) => {
  try {
    const items = await prisma.canteenItem.findMany({
      where: { isAvailable: true }
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const addCanteenItem = async (req: Request, res: Response) => {
  try {
    const { name, description, price, quantity, imageUrl } = req.body;
    
    const item = await prisma.canteenItem.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        imageUrl
      }
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add item' });
  }
};

export const toggleCanteenStatus = async (req: Request, res: Response) => {
  try {
    const { isOpen } = req.body;
    const profile = await prisma.canteenProfile.findUnique({
      where: { userId: req.user!.id }
    });

    if (!profile) return res.status(404).json({ error: 'Canteen profile not found' });

    const updated = await prisma.canteenProfile.update({
      where: { id: profile.id },
      data: { isOpen }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const deleteCanteenItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.canteenItem.delete({
      where: { id }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
};

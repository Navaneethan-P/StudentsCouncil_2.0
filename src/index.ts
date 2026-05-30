import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import assignmentRoutes from './routes/assignmentRoutes';
import academicRoutes from './routes/academicRoutes';
import canteenRoutes from './routes/canteenRoutes';
import feedRoutes from './routes/feedRoutes';
import voteRoutes from './routes/voteRoutes';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/canteen', canteenRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/vote', voteRoutes);

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

export { prisma };

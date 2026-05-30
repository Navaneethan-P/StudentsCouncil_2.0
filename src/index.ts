import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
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
import paymentRoutes from './routes/paymentRoutes';
import uploadRoutes from './routes/uploadRoutes';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

// Make io accessible to routes via req.app.get('io')
app.set('io', io);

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
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  // Real-time Canteen Orders
  socket.on('join_canteen', () => {
    socket.join('canteen_orders');
    console.log('Client joined canteen_orders room');
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export { prisma };

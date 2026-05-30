import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// In a real production app, you would initialize Razorpay here:
// import Razorpay from 'razorpay';
// const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_SECRET });

export const getPendingFees = async (req: Request, res: Response) => {
  try {
    const userRole = req.user!.role;
    const userId = req.user!.id;

    if (userRole === 'PARENT') {
      const parent = await prisma.parentProfile.findUnique({
        where: { userId },
        include: { children: { include: { fees: true } } }
      });
      
      if (!parent) return res.status(404).json({ error: 'Parent profile not found' });
      
      // Flatten all children fees
      const allFees = parent.children.flatMap(child => child.fees);
      return res.json(allFees);
    } 
    
    if (userRole === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({
        where: { userId },
        include: { fees: true }
      });
      
      if (!student) return res.status(404).json({ error: 'Student profile not found' });
      return res.json(student.fees);
    }

    res.status(403).json({ error: 'Unauthorized to view fees' });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching fees' });
  }
};

export const createPaymentOrder = async (req: Request, res: Response) => {
  try {
    const { feeRecordId, amount } = req.body;
    
    // Verify fee exists
    const fee = await prisma.feeRecord.findUnique({ where: { id: feeRecordId } });
    if (!fee) return res.status(404).json({ error: 'Fee record not found' });

    // MOCK RAZORPAY ORDER CREATION
    // const options = { amount: amount * 100, currency: "INR", receipt: feeRecordId };
    // const order = await razorpay.orders.create(options);
    
    const mockOrderId = `order_${Math.random().toString(36).substring(7)}`;

    res.json({
      orderId: mockOrderId,
      amount: amount,
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID || "rzp_test_mockKey123"
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create payment order' });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { feeRecordId, razorpay_payment_id, razorpay_order_id, razorpay_signature, amountPaid } = req.body;

    // In production, verify the Razorpay signature using crypto
    // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET).update(...).digest('hex');
    
    // Create successful transaction record
    const transaction = await prisma.paymentTransaction.create({
      data: {
        feeRecordId,
        amountPaid,
        method: 'RAZORPAY',
        referenceId: razorpay_payment_id
      }
    });

    // Update fee record status
    await prisma.feeRecord.update({
      where: { id: feeRecordId },
      data: { status: 'PAID' }
    });

    res.json({ success: true, transaction });
  } catch (error) {
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

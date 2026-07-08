import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  createOrder,
  verifyPayment,
  getHistory,
} from '../controllers/paymentController.js';

const router = express.Router();

router.post('/create-order', verifyToken, createOrder);
router.post('/verify', verifyToken, verifyPayment);
router.get('/history', verifyToken, getHistory);

export default router;

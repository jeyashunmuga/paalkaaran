import express from 'express';
import {
  signup,
  verifyOtp,
  login,
  logout,
  getProfile,
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/verify-otp', verifyOtp);
router.post('/login', login);
router.post('/logout', logout);
router.get('/profile', verifyToken, getProfile);

export default router;

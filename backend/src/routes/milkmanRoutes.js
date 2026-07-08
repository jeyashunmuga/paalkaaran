import express from 'express';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { setPrice, getProfile } from '../controllers/milkmanController.js';

const router = express.Router();

router.post('/set-price', verifyToken, authorizeRoles('milkman'), setPrice);
router.get('/profile', verifyToken, authorizeRoles('milkman'), getProfile);

export default router;

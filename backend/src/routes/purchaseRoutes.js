import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  addPurchase,
  getMyPurchases,
  getMilkmanCustomers,
  markPurchasePaid,
} from '../controllers/purchaseController.js';

const router = express.Router();

router.post('/add', verifyToken, addPurchase);
router.get('/my-purchases', verifyToken, getMyPurchases);
router.get('/milkman-customers', verifyToken, getMilkmanCustomers);
router.put('/:purchaseId/paid', verifyToken, markPurchasePaid);

export default router;

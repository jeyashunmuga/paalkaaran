import pool from '../config/db.js';
import {
  createPaymentQuery,
  getPaymentByOrderId,
  updatePaymentStatusQuery,
  getPaymentsByCustomer,
} from '../queries/paymentQueries.js';


export async function createOrder(req, res) {
  try {
    const { amount } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    if (!req.user.milkman_id) {
      return res.status(400).json({ message: 'You are not linked to a milkman' });
    }

    const order = {
      id: `order_${Date.now()}`,
      amount: Number(amount) * 100,
      currency: 'INR',
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    await pool.execute(createPaymentQuery, [
      req.user.id,
      req.user.milkman_id,
      amount,
      'pending',
      order.id,
    ]);

    return res.json({ order, message: 'Payment request sent to milkman' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
}

export async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification data is required' });
    }

    const [rows] = await pool.execute(getPaymentByOrderId, [razorpay_order_id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await pool.execute(updatePaymentStatusQuery, [
      'paid',
      razorpay_payment_id,
      razorpay_signature,
      rows[0].id,
    ]);

    return res.json({ message: 'Payment verified successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Payment verification failed', error: error.message });
  }
}

export async function getHistory(req, res) {
  try {
    const [rows] = await pool.execute(getPaymentsByCustomer, [req.user.id]);
    return res.json({ payments: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load payment history', error: error.message });
  }
}

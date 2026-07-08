export const createPaymentQuery = `INSERT INTO payments (customer_id, milkman_id, amount, status, razorpay_order_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())`;
export const getPaymentByOrderId = 'SELECT * FROM payments WHERE razorpay_order_id = ? LIMIT 1';
export const updatePaymentStatusQuery = `UPDATE payments SET status = ?, razorpay_payment_id = ?, razorpay_signature = ?, updated_at = NOW() WHERE id = ?`;
export const getPaymentsByCustomer = 'SELECT * FROM payments WHERE customer_id = ? ORDER BY created_at DESC';

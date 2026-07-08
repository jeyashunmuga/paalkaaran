export const createPurchaseQuery = `INSERT INTO purchases (customer_id, milkman_id, litres, price_per_litre, total_amount, purchase_date, is_paid, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())`;
export const getPurchasesByCustomer = 'SELECT * FROM purchases WHERE customer_id = ? ORDER BY purchase_date DESC';
export const getPurchasesByMilkman = 'SELECT * FROM purchases WHERE milkman_id = ? ORDER BY purchase_date DESC';
export const markPurchasePaidQuery = 'UPDATE purchases SET is_paid = 1 WHERE id = ?';

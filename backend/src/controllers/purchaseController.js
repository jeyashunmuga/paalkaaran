import pool from '../config/db.js';
import {
  createPurchaseQuery,
  getPurchasesByCustomer,
  getPurchasesByMilkman,
  markPurchasePaidQuery,
} from '../queries/purchaseQueries.js';

async function getMilkmanPricePerLitre(milkmanId) {
  const [rows] = await pool.execute('SELECT price_per_litre FROM users WHERE id = ? LIMIT 1', [milkmanId]);
  return rows[0]?.price_per_litre ?? 0;
}

export async function addPurchase(req, res) {
  try {
    const { litres, purchaseDate } = req.body;
    if (!litres || Number(litres) <= 0 || !purchaseDate) {
      return res.status(400).json({ message: 'Litres and purchaseDate are required' });
    }

    const customerId = req.user.id;
    const milkmanId = req.user.milkman_id;
    if (!milkmanId) {
      return res.status(400).json({ message: 'Customer is not linked to a milkman' });
    }

    const pricePerLitre = await getMilkmanPricePerLitre(milkmanId);
    const totalAmount = Number(litres) * Number(pricePerLitre);

    await pool.execute(createPurchaseQuery, [
      customerId,
      milkmanId,
      litres,
      pricePerLitre,
      totalAmount,
      purchaseDate,
    ]);

    return res.json({ message: 'Purchase recorded successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to add purchase', error: error.message });
  }
}

export async function getMyPurchases(req, res) {
  try {
    const customerId = req.user.id;
    const [rows] = await pool.execute(getPurchasesByCustomer, [customerId]);
    return res.json({ purchases: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load purchases', error: error.message });
  }
}

export async function getMilkmanCustomers(req, res) {
  try {
    const milkmanId = req.user.id;
    const [rows] = await pool.execute(getPurchasesByMilkman, [milkmanId]);
    return res.json({ purchases: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load milkman purchases', error: error.message });
  }
}

export async function markPurchasePaid(req, res) {
  try {
    const { purchaseId } = req.params;
    const [purchaseRows] = await pool.execute('SELECT customer_id, milkman_id FROM purchases WHERE id = ? LIMIT 1', [purchaseId]);

    if (!purchaseRows.length) {
      return res.status(404).json({ message: 'Purchase not found' });
    }

    const purchase = purchaseRows[0];
    await pool.execute(markPurchasePaidQuery, [purchaseId]);

    const [paymentRows] = await pool.execute(
      'SELECT id FROM payments WHERE customer_id = ? AND milkman_id = ? AND status = ? ORDER BY created_at DESC LIMIT 1',
      [purchase.customer_id, purchase.milkman_id, 'pending']
    );

    if (paymentRows.length) {
      await pool.execute('UPDATE payments SET status = ?, updated_at = NOW() WHERE id = ?', ['paid', paymentRows[0].id]);
    }

    return res.json({ message: 'Purchase marked as paid' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to mark purchase paid', error: error.message });
  }
}

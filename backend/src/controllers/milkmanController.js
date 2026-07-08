import pool from '../config/db.js';
import { getUserById } from '../queries/userQueries.js';

export async function setPrice(req, res) {
  try {
    const { pricePerLitre } = req.body;
    if (typeof pricePerLitre !== 'number' || pricePerLitre <= 0) {
      return res.status(400).json({ message: 'Valid pricePerLitre is required' });
    }

    await pool.execute('UPDATE users SET price_per_litre = ? WHERE id = ?', [pricePerLitre, req.user.id]);

    return res.json({ message: 'Price updated successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update price', error: error.message });
  }
}

export async function getProfile(req, res) {
  try {
    const [rows] = await pool.execute(getUserById, [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Milkman not found' });
    }

    const milkman = rows[0];
    delete milkman.password;
    return res.json({ milkman });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to load milkman profile', error: error.message });
  }
}

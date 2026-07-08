export const getUserByEmail = 'SELECT * FROM users WHERE email = ? LIMIT 1';
export const getUserByReferralCode = 'SELECT * FROM users WHERE referral_code = ? LIMIT 1';
export const createUserQuery = `INSERT INTO users (email, password, role, is_verified, milkman_id, referral_code, price_per_litre, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`; 
export const getUserById = 'SELECT * FROM users WHERE id = ? LIMIT 1';

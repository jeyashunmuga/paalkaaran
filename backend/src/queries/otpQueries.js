export const createOtpQuery = 'INSERT INTO otp (email, otp, expires_at, is_used) VALUES (?, ?, ?, 0)';
export const getOtpByEmail = 'SELECT * FROM otp WHERE email = ? AND is_used = 0 ORDER BY id DESC LIMIT 1';
export const markOtpUsed = 'UPDATE otp SET is_used = 1 WHERE id = ?';

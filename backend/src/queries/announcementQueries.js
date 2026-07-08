export const createAnnouncementQuery = `INSERT INTO announcements (milkman_id, title, message, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())`;
export const getAnnouncementsByMilkman = 'SELECT * FROM announcements WHERE milkman_id = ? ORDER BY created_at DESC';
export const getAnnouncementsForCustomers = `SELECT a.* FROM announcements a JOIN users u ON a.milkman_id = u.id WHERE u.role = 'milkman' ORDER BY a.created_at DESC`;
export const updateAnnouncementQuery = 'UPDATE announcements SET title = ?, message = ?, updated_at = NOW() WHERE id = ?';
export const deleteAnnouncementQuery = 'DELETE FROM announcements WHERE id = ?';
export const getAnnouncementById = 'SELECT * FROM announcements WHERE id = ? LIMIT 1';

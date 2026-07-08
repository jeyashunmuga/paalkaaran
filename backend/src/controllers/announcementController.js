import pool from '../config/db.js';
import {
  createAnnouncementQuery,
  getAnnouncementsByMilkman,
  getAnnouncementsForCustomers,
  updateAnnouncementQuery,
  deleteAnnouncementQuery,
  getAnnouncementById,
} from '../queries/announcementQueries.js';

export async function createAnnouncement(req, res) {
  try {
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    await pool.execute(createAnnouncementQuery, [req.user.id, title, message]);
    return res.json({ message: 'Announcement created successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to create announcement', error: error.message });
  }
}

export async function getMyAnnouncements(req, res) {
  try {
    const [rows] = await pool.execute(getAnnouncementsByMilkman, [req.user.id]);
    return res.json({ announcements: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load announcements', error: error.message });
  }
}

export async function getMilkmanAnnouncements(req, res) {
  try {
    const [rows] = await pool.execute(getAnnouncementsForCustomers);
    return res.json({ announcements: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load announcements', error: error.message });
  }
}

export async function updateAnnouncement(req, res) {
  try {
    const { id } = req.params;
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const [rows] = await pool.execute(getAnnouncementById, [id]);
    if (!rows.length || rows[0].milkman_id !== req.user.id) {
      return res.status(404).json({ message: 'Announcement not found or access denied' });
    }

    await pool.execute(updateAnnouncementQuery, [title, message, id]);
    return res.json({ message: 'Announcement updated successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update announcement', error: error.message });
  }
}

export async function deleteAnnouncement(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(getAnnouncementById, [id]);
    if (!rows.length || rows[0].milkman_id !== req.user.id) {
      return res.status(404).json({ message: 'Announcement not found or access denied' });
    }

    await pool.execute(deleteAnnouncementQuery, [id]);
    return res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to delete announcement', error: error.message });
  }
}

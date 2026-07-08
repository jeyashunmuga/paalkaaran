import express from 'express';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  createAnnouncement,
  getMyAnnouncements,
  getMilkmanAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';

const router = express.Router();

router.post('/create', verifyToken, authorizeRoles('milkman'), createAnnouncement);
router.get('/my-announcements', verifyToken, authorizeRoles('milkman'), getMyAnnouncements);
router.get('/milkman-announcements', verifyToken, getMilkmanAnnouncements);
router.put('/:id', verifyToken, authorizeRoles('milkman'), updateAnnouncement);
router.delete('/:id', verifyToken, authorizeRoles('milkman'), deleteAnnouncement);

export default router;

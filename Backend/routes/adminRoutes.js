import express from 'express';
import {
    getAllUsers,
    getDashboardStats,
    verifyNGO,
    verifyVolunteer,
    getMonthlyReport,
    exportReportsExcel,
    getLeaderboard,
    getIndividualReport,
    updateUser,
    deleteUser,
    updateUserStatus
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/users', protect, authorize('admin'), getAllUsers);
router.get('/users/:role', protect, authorize('admin'), getAllUsers);
router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.put('/users/:id/verify', protect, authorize('admin'), verifyNGO);
router.put('/users/:id/verify-volunteer', protect, authorize('admin'), verifyVolunteer);
router.get('/reports', protect, authorize('admin'), getMonthlyReport);
router.get('/reports/export', protect, authorize('admin'), exportReportsExcel);
router.get('/reports/user/:userId', protect, authorize('admin'), getIndividualReport);
router.get('/leaderboard', protect, authorize('admin'), getLeaderboard);

router.route('/users/:id')
    .put(protect, authorize('admin'), updateUser)
    .delete(protect, authorize('admin'), deleteUser);

router.put('/users/:id/status', protect, authorize('admin'), updateUserStatus);

export default router;

import db from '../config/db.js';
import { emitToUser } from '../utils/socket.js';

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markNotificationAsRead = async (req, res) => {
    try {
        await db.query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Helper function to create notification (internal use) + real-time emit
export const createNotification = async (userId, message) => {
    try {
        const [result] = await db.query(
            'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
            [userId, message]
        );
        emitToUser(userId, 'notification', { id: result.insertId, message });
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

// Notify all admin users (e.g. on new donor/receiver/volunteer registration)
export const createNotificationForAllAdmins = async (message) => {
    try {
        const [admins] = await db.query("SELECT id FROM users WHERE role = 'admin'");
        for (const admin of admins) {
            await createNotification(admin.id, message);
        }
    } catch (error) {
        console.error('Error notifying admins:', error);
    }
};

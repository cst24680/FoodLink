import db from '../config/db.js';
import { createNotification } from './notificationController.js';

// @desc    Submit a complaint
// @route   POST /api/complaints
// @access  Private
export const submitComplaint = async (req, res) => {
    const { subject, description } = req.body;
    const userId = req.user.id;

    if (!subject || !description) {
        return res.status(400).json({ message: 'Subject and description are required' });
    }

    try {
        await db.query(
            'INSERT INTO complaints (user_id, subject, description, status) VALUES (?, ?, ?, ?)',
            [userId, subject, description, 'Open']
        );

        // Notify Admins
        const [admins] = await db.query('SELECT id FROM users WHERE role = "admin"');
        for (const admin of admins) {
            await createNotification(admin.id, `New complaint received from user #${userId}: ${subject}`);
        }

        res.status(201).json({ message: 'Complaint submitted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all complaints
// @route   GET /api/complaints/admin
// @access  Private (Admin)
export const getAllComplaints = async (req, res) => {
    try {
        const query = `
            SELECT c.*, u.name as user_name, u.role as user_role 
            FROM complaints c 
            JOIN users u ON c.user_id = u.id 
            ORDER BY c.created_at DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Resolve a complaint
// @route   PUT /api/complaints/:id/resolve
// @access  Private (Admin)
export const resolveComplaint = async (req, res) => {
    const { id } = req.params;
    try {
        // Get user_id of the complainant
        const [complaint] = await db.query('SELECT user_id, subject FROM complaints WHERE id = ?', [id]);
        if (complaint.length === 0) return res.status(404).json({ message: 'Complaint not found' });
        const { user_id, subject } = complaint[0];

        await db.query('UPDATE complaints SET status = ? WHERE id = ?', ['Resolved', id]);

        // Notify User
        await createNotification(user_id, `Your complaint regarding "${subject}" has been marked as resolved by admin.`);

        res.status(200).json({ message: 'Complaint marked as resolved' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

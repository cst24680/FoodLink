import db from '../config/db.js';
import { createNotification } from './notificationController.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res) => {
    try {
        const role = req.params.role;
        let query = 'SELECT id, name, email, role, phone, is_active, is_verified, created_at FROM users';
        let params = [];

        if (role) {
            query += ' WHERE role = ?';
            params.push(role);
        }

        const [rows] = await db.query(query, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// ... existing getDashboardStats and verifyNGO ...

// @desc    Update User Status (Block/Unblock)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
export const updateUserStatus = async (req, res) => {
    const { id } = req.params;
    // Support both is_active (from frontend adminService) and status for compatibility
    const isActive = req.body.is_active !== undefined ? req.body.is_active : req.body.status;
    if (isActive === undefined) {
        return res.status(400).json({ message: 'is_active or status is required (1 = Active, 0 = Blocked)' });
    }
    const value = isActive ? 1 : 0;

    try {
        await db.query('UPDATE users SET is_active = ? WHERE id = ?', [value, id]);

        // Optional: Notify user about status change
        const [user] = await db.query('SELECT role, name FROM users WHERE id = ?', [id]);
        if (user.length > 0) {
            const message = value === 1
                ? `Your account has been activated.`
                : `Your account has been blocked by the administrator.`;
            await createNotification(id, message);
        }

        res.status(200).json({ message: 'User status updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete User
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res) => {
    const { id } = req.params;

    try {
        // Find user first to check role if needed or notify
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update User Basic Info (Admin override)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
export const updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, phone, role } = req.body;

    try {
        await db.query(
            'UPDATE users SET name = ?, phone = ?, role = ? WHERE id = ?',
            [name, phone, role, id]
        );
        res.status(200).json({ message: 'User updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get dashboard stats (food saved, donations, volunteers, etc.)
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getDashboardStats = async (req, res) => {
    try {
        const [donationCount] = await db.query('SELECT COUNT(*) as count FROM donations');
        const [deliveredCount] = await db.query('SELECT COUNT(*) as count FROM donations WHERE status = "delivered"');
        const [postedCount] = await db.query("SELECT COUNT(*) as count FROM donations WHERE status = 'posted'");
        const [expiredCount] = await db.query("SELECT COUNT(*) as count FROM donations WHERE status = 'expired'");
        const [userCount] = await db.query('SELECT COUNT(*) as count FROM users');
        const [volunteerCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "volunteer"');
        const [activeVolunteerCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "volunteer" AND is_active = 1');
        const [donorCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "donor"');
        const [receiverCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "receiver"');
        const [activeDonorCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "donor" AND is_active = 1');
        const [utilizedReceivers] = await db.query('SELECT COUNT(DISTINCT receiver_id) as count FROM donations WHERE receiver_id IS NOT NULL');

        // Food saved: sum quantity (numeric part) from delivered donations
        const [deliveredRows] = await db.query('SELECT quantity FROM donations WHERE status = "delivered"');
        let foodSavedKg = 0;
        for (const row of deliveredRows || []) {
            const num = parseFloat(String(row.quantity || '').replace(/[^0-9.]/g, '')) || 0;
            foodSavedKg += num;
        }
        foodSavedKg = Math.round(foodSavedKg * 10) / 10;

        // Pending NGOs (unverified or inactive receivers) for dashboard table
        const [recentNGOs] = await db.query(
            `SELECT id, name, email FROM users WHERE role = 'receiver' AND (is_verified = 0 OR is_active = 0) ORDER BY created_at DESC LIMIT 10`
        );
        const recentNGOsFormatted = (recentNGOs || []).map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            regId: u.email,
            status: 'Pending',
        }));

        // Donation trend for chart (last 6 months): count + food saved per month
        const [trendRows] = await db.query(`
            SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as total
            FROM donations
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY month
            ORDER BY month ASC
        `);
        const [deliveredByMonth] = await db.query(`
            SELECT DATE_FORMAT(created_at, '%Y-%m') as month, quantity
            FROM donations
            WHERE status = 'delivered' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        `);
        const savedByMonth = {};
        for (const row of deliveredByMonth || []) {
            const m = row.month;
            if (!savedByMonth[m]) savedByMonth[m] = 0;
            const num = parseFloat(String(row.quantity || '').replace(/[^0-9.]/g, '')) || 0;
            savedByMonth[m] += num;
        }
        const donationsTrend = (trendRows || []).map((r) => ({
            month: r.month,
            count: r.total,
            saved: Math.round((savedByMonth[r.month] || 0) * 10) / 10,
        }));

        res.status(200).json({
            totalDonations: donationCount[0].count,
            deliveredDonations: deliveredCount[0].count,
            postedDonations: postedCount[0].count,
            expiredDonations: expiredCount[0].count,
            totalUsers: userCount[0].count,
            totalVolunteers: volunteerCount[0].count,
            activeVolunteers: activeVolunteerCount[0].count,
            totalDonors: donorCount[0].count,
            totalReceivers: receiverCount[0].count,
            activeDonors: activeDonorCount[0].count,
            utilizedReceivers: utilizedReceivers[0].count,
            registeredDonors: donorCount[0].count,
            registeredNGOs: receiverCount[0].count,
            foodSavedKg,
            recentNGOs: recentNGOsFormatted,
            analytics: { donationsTrend },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Verify/Unverify NGO (approve = set is_verified and is_active so they can log in)
// @route   PUT /api/admin/users/:id/verify
// @access  Private (Admin)
export const verifyNGO = async (req, res) => {
    const { id } = req.params;
    const { is_verified } = req.body;

    try {
        if (is_verified) {
            await db.query(
                'UPDATE users SET is_verified = 1, is_active = 1 WHERE id = ? AND role = "receiver"',
                [id]
            );
        } else {
            await db.query('UPDATE users SET is_verified = ? WHERE id = ? AND role = "receiver"', [is_verified, id]);
        }

        // Notify NGO
        const message = is_verified ?
            'Your NGO account has been approved! You can now log in and accept donations.' :
            'Your NGO verification status has been revoked. Please contact support.';
        await createNotification(id, message);

        res.status(200).json({ message: `NGO ${is_verified ? 'verified' : 'unverified'} successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Approve/Reject Volunteer
// @route   PUT /api/admin/users/:id/verify-volunteer
// @access  Private (Admin)
export const verifyVolunteer = async (req, res) => {
    const { id } = req.params;
    const { approved } = req.body;

    try {
        const [rows] = await db.query('SELECT id, name FROM users WHERE id = ? AND role = "volunteer"', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Volunteer not found' });
        }

        if (approved) {
            await db.query('UPDATE users SET is_active = 1 WHERE id = ? AND role = "volunteer"', [id]);
        } else {
            await db.query('DELETE FROM users WHERE id = ? AND role = "volunteer"', [id]);
        }

        const message = approved
            ? 'Your volunteer account has been approved! You can now log in and accept delivery tasks.'
            : 'Your volunteer application has been rejected. Please contact support for details.';
        await createNotification(id, message);

        res.status(200).json({ message: `Volunteer ${approved ? 'approved' : 'rejected'} successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get Monthly/Date-range Reports
// @route   GET /api/admin/reports
// @access  Private (Admin)
export const getMonthlyReport = async (req, res) => {
    try {
        const { from, to } = req.query;
        let query = `
            SELECT 
                DATE_FORMAT(created_at, '%Y-%m') as month,
                COUNT(*) as total_donations,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_count,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_count,
                SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired_count
            FROM donations
        `;
        const params = [];
        if (from) {
            query += " WHERE created_at >= ?";
            params.push(from);
        }
        if (to) {
            query += (params.length ? " AND " : " WHERE ") + " created_at <= ?";
            params.push(to + ' 23:59:59');
        }
        query += " GROUP BY month ORDER BY month DESC";
        const [rows] = await db.query(query, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Export reports as Excel
// @route   GET /api/admin/reports/export
// @access  Private (Admin)
export const exportReportsExcel = async (req, res) => {
    try {
        const ExcelJS = await import('exceljs');
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Donations Report');

        const [donations] = await db.query(`
            SELECT d.id, d.food_type, d.quantity, d.expiry_time, d.pickup_location, d.status, d.created_at,
                   u1.name as donor_name, u2.name as receiver_name
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            ORDER BY d.created_at DESC
        `);

        sheet.columns = [
            { header: 'ID', key: 'id', width: 8 },
            { header: 'Food Type', key: 'food_type', width: 14 },
            { header: 'Quantity', key: 'quantity', width: 12 },
            { header: 'Expiry', key: 'expiry_time', width: 20 },
            { header: 'Pickup Location', key: 'pickup_location', width: 30 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Donor', key: 'donor_name', width: 18 },
            { header: 'Receiver', key: 'receiver_name', width: 18 },
            { header: 'Created', key: 'created_at', width: 20 },
        ];
        sheet.addRows(donations);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=donations-report.xlsx');
        await workbook.xlsx.write(res);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Export failed' });
    }
};

// @desc    Volunteer leaderboard (for admin/analytics)
// @route   GET /api/admin/leaderboard
// @access  Private (Admin)
export const getLeaderboard = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT u.id, u.name, u.email, COALESCE(SUM(r.points), 0) as total_points, COUNT(r.id) as completed_deliveries
            FROM users u
            LEFT JOIN rewards r ON u.id = r.volunteer_id
            WHERE u.role = 'volunteer'
            GROUP BY u.id
            ORDER BY total_points DESC
        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get individual user report (donations/deliveries for a specific user, admin use)
// @route   GET /api/admin/reports/user/:userId
// @access  Private (Admin)
export const getIndividualReport = async (req, res) => {
    try {
        const { userId } = req.params;
        const { from, to } = req.query;

        const [userRows] = await db.query(
            'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
            [userId]
        );
        if (userRows.length === 0) return res.status(404).json({ message: 'User not found' });
        const user = userRows[0];

        let whereClause = '';
        const params = [userId];
        if (user.role === 'donor') {
            whereClause = 'WHERE d.donor_id = ?';
        } else if (user.role === 'receiver') {
            whereClause = 'WHERE d.receiver_id = ?';
        } else if (user.role === 'volunteer') {
            whereClause = 'WHERE d.volunteer_id = ?';
        } else {
            return res.status(400).json({ message: 'Reports are for donor, receiver, or volunteer users' });
        }

        if (from) {
            whereClause += ' AND d.created_at >= ?';
            params.push(from);
        }
        if (to) {
            whereClause += ' AND d.created_at <= ?';
            params.push(to + ' 23:59:59');
        }

        const [donations] = await db.query(`
            SELECT d.id, d.food_type, d.quantity, d.expiry_time, d.pickup_location,
                   d.delivery_location, d.status, d.created_at,
                   u1.name as donor_name, u2.name as receiver_name, u3.name as volunteer_name
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            LEFT JOIN users u3 ON d.volunteer_id = u3.id
            ${whereClause}
            ORDER BY d.created_at DESC
        `, params);

        const total = donations.length;
        const posted = donations.filter(d => d.status === 'posted').length;
        const accepted = donations.filter(d => d.status === 'accepted').length;
        const picked = donations.filter(d => d.status === 'picked').length;
        const delivered = donations.filter(d => d.status === 'delivered').length;
        const cancelled = donations.filter(d => d.status === 'cancelled').length;
        const expired = donations.filter(d => d.status === 'expired').length;

        let totalPoints = 0;
        if (user.role === 'volunteer') {
            const [pts] = await db.query('SELECT COALESCE(SUM(points), 0) as p FROM rewards WHERE volunteer_id = ?', [userId]);
            totalPoints = pts[0].p || 0;
        }

        res.status(200).json({
            user,
            summary: { total, posted, accepted, picked, delivered, cancelled, expired, totalPoints },
            donations
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};


import db from '../config/db.js';
import { createNotification } from './notificationController.js';

// Mark donations as expired when expiry_time has passed (auto-expiry)
// Requires donations.status ENUM to include 'expired'. Run Backend/migrations/add-expired-status.sql if you get "Data truncated" error.
const markExpiredDonations = async () => {
    try {
        await db.query(
            "UPDATE donations SET status = 'expired' WHERE status = 'posted' AND expiry_time < NOW()"
        );
    } catch (e) {
        if (e.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' || (e.sqlMessage && e.sqlMessage.includes('status'))) {
            console.warn('markExpiredDonations: status "expired" not in ENUM. Run Backend/migrations/add-expired-status.sql to add it. Skipping auto-expiry.');
            return;
        }
        console.error('markExpiredDonations:', e);
    }
};

// Parse lat,lng from pickup_location string like "Address (12.34, 56.78)"
const parseCoordsFromLocation = (locationText) => {
    if (!locationText || typeof locationText !== 'string') return null;
    const match = locationText.match(/\((-?\d+\.?\d*),\s*(-?\d+\.?\d*)\)/);
    if (match) return { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
    return null;
};

const haversineKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

// @desc    Get all donations
// @route   GET /api/donations
// @access  Public
export const getDonations = async (req, res) => {
    try {
        const query = `
            SELECT 
                d.*, 
                u1.name as donor, 
                u2.name as receiver,
                u3.name as volunteer
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            LEFT JOIN users u3 ON d.volunteer_id = u3.id
            ORDER BY d.created_at DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a donation
// @route   POST /api/donations
// @access  Private (Donor)
export const createDonation = async (req, res) => {
    const { food_type, quantity, expiry_time, pickup_location, delivery_location } = req.body;

    // Check for image (optional)
    const image = req.file ? req.file.filename : null;

    if (!food_type || !quantity || !expiry_time || !pickup_location) {
        return res.status(400).json({
            message: 'Missing required fields: food type, quantity, expiry time, and pickup location are required.',
        });
    }

    // Normalize expiry_time: "YYYY-MM-DDTHH:mm" -> "YYYY-MM-DD HH:mm:00" for MySQL
    let expiryForDb = expiry_time;
    if (typeof expiry_time === 'string' && expiry_time.includes('T')) {
        expiryForDb = expiry_time.replace('T', ' ').trim();
        if (/^\d{4}-\d{2}-\d{2} \d{1,2}:\d{2}$/.test(expiryForDb)) expiryForDb += ':00';
    }

    try {
        const [result] = await db.query(
            'INSERT INTO donations (donor_id, food_type, quantity, expiry_time, pickup_location, delivery_location, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, food_type, quantity, expiryForDb, pickup_location, delivery_location || null, image, 'posted']
        );

        res.status(201).json({
            id: result.insertId,
            donor_id: req.user.id,
            food_type,
            quantity,
            expiry_time,
            pickup_location,
            delivery_location: delivery_location || null,
            image,
            status: 'posted',
        });
    } catch (error) {
        console.error('createDonation error:', error);
        const msg = error.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' || error.sqlMessage
            ? 'Invalid data (e.g. expiry date format). Use date and time.'
            : 'Failed to create donation. Try again.';
        res.status(500).json({ message: msg });
    }
};

// @desc    Update donation status (For Receiver/Volunteer)
// @route   PUT /api/donations/:id
// @access  Private
export const updateDonationStatus = async (req, res) => {
    const { status } = req.body;
    const donationId = req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        let query = '';
        let params = [];
        let notificationMessage = '';
        let recipientId = null;

        // Fetch donation to get donor_id for notification
        const [donation] = await db.query('SELECT donor_id FROM donations WHERE id = ?', [donationId]);
        if (donation.length === 0) return res.status(404).json({ message: 'Donation not found' });
        const donorId = donation[0].donor_id;

        // Logic based on role and status transition
        if (userRole === 'receiver' && status === 'accepted') {
            query = 'UPDATE donations SET status = ?, receiver_id = ? WHERE id = ?';
            params = [status, userId, donationId];
            notificationMessage = `Your donation has been accepted by a receiver.`;
            recipientId = donorId;
        } else if (userRole === 'volunteer') {
            // Fetch full donation to check volunteer_id and current status
            const [donationRow] = await db.query('SELECT id, status, volunteer_id, receiver_id FROM donations WHERE id = ?', [donationId]);
            const currentStatus = donationRow[0]?.status;
            const assignedVolunteerId = donationRow[0]?.volunteer_id;
            const receiverId = donationRow[0]?.receiver_id || null;

            if (status === 'accepted') {
                // "Ready to Pickup": volunteer was assigned by admin (status was 'posted'), now confirming
                if (assignedVolunteerId !== userId) {
                    return res.status(403).json({ message: 'Not assigned to this task' });
                }
                if (currentStatus !== 'posted') {
                    return res.status(400).json({ message: 'Task is not in assigned state' });
                }
                query = 'UPDATE donations SET status = ? WHERE id = ? AND volunteer_id = ?';
                params = [status, donationId, userId];
                notificationMessage = `Volunteer is ready to pick up your donation.`;
                recipientId = donorId;
            } else if (status === 'picked') {
                query = 'UPDATE donations SET status = ?, volunteer_id = ? WHERE id = ?';
                params = [status, userId, donationId];
                notificationMessage = `Your donation is being picked up by a volunteer.`;
                recipientId = donorId;

                if (receiverId) {
                    await createNotification(receiverId, `Food is picked up and is on its way to you!`);
                }
            } else if (status === 'delivered') {
                query = 'UPDATE donations SET status = ? WHERE id = ? AND volunteer_id = ?';
                params = [status, donationId, userId];
                notificationMessage = `Your donation has been successfully delivered!`;
                recipientId = donorId;

                // Notify Receiver
                if (receiverId) {
                    await createNotification(receiverId, `Food has been delivered. Thank you!`);
                }

                // Notify Admins
                const [admins] = await db.query('SELECT id FROM users WHERE role = "admin"');
                for (const admin of admins) {
                    await createNotification(admin.id, `New successful delivery: Donation #${donationId} completed.`);
                }

                // Add reward points logic here if needed
                if (status === 'delivered') {
                    await db.query('INSERT INTO rewards (volunteer_id, donation_id, points) VALUES (?, ?, ?)', [userId, donationId, 10]);
                }
            }
        } else if (userRole === 'donor' || userRole === 'admin') {
            // Allow donor/admin to update status generally (e.g., cancel)
            query = 'UPDATE donations SET status = ? WHERE id = ?';
            params = [status, donationId];
        } else {
            return res.status(400).json({ message: 'Invalid status update for this role' });
        }

        if (query) {
            await db.query(query, params);

            // Trigger Notification
            if (notificationMessage && recipientId) {
                await createNotification(recipientId, notificationMessage);
            }

            // Notify admins when volunteer clicks "Ready to Pickup" (status -> accepted)
            if (userRole === 'volunteer' && status === 'accepted') {
                const [admins] = await db.query('SELECT id FROM users WHERE role = "admin"');
                for (const admin of admins) {
                    await createNotification(admin.id, `Volunteer is ready to pickup for Donation #${donationId}.`);
                }
            }

            res.status(200).json({ id: donationId, status });
        } else {
            res.status(400).json({ message: 'No valid update operation found' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Assign a volunteer to a donation (Admin)
// @route   PUT /api/donations/:id/assign-volunteer
// @access  Private (Admin)
export const assignVolunteerToDonation = async (req, res) => {
    const donationId = req.params.id;
    const { volunteer_id: volunteerId } = req.body;

    if (!volunteerId) {
        return res.status(400).json({ message: 'volunteer_id is required' });
    }

    try {
        const [donation] = await db.query(
            'SELECT id, status, donor_id, receiver_id, volunteer_id FROM donations WHERE id = ?',
            [donationId]
        );
        if (donation.length === 0) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        const [volunteer] = await db.query(
            "SELECT id, name FROM users WHERE id = ? AND role = 'volunteer' AND is_active = 1",
            [volunteerId]
        );
        if (volunteer.length === 0) {
            return res.status(400).json({ message: 'Invalid or inactive volunteer' });
        }

        const status = donation[0].status;
        const receiverId = donation[0].receiver_id;

        // Admin can only assign a volunteer after a receiver has accepted the donation
        if (status !== 'accepted' || !receiverId) {
            return res.status(400).json({
                message: 'A volunteer can only be assigned after a receiver (NGO) has accepted the donation.'
            });
        }

        // If already assigned to a volunteer (status 'posted'), admin cannot change until volunteer cancels
        const currentVolunteerId = donation[0].volunteer_id;
        if (currentVolunteerId != null) {
            return res.status(400).json({
                message: 'Assignment cannot be changed. The assigned volunteer must cancel the pickup first.'
            });
        }

        // Set status to 'posted' so volunteer sees it in Available Tasks and must click "Ready to Pickup" to move to Active
        await db.query(
            'UPDATE donations SET volunteer_id = ?, status = ? WHERE id = ?',
            [volunteerId, 'posted', donationId]
        );

        await createNotification(donation[0].donor_id, `A volunteer has been assigned to your donation (Donation #${donationId}).`);
        if (donation[0].receiver_id) {
            await createNotification(donation[0].receiver_id, `A volunteer has been assigned to deliver your food (Donation #${donationId}).`);
        }
        await createNotification(volunteerId, `You have been assigned to Donation #${donationId}. Please proceed to pickup.`);

        res.status(200).json({ message: 'Volunteer assigned successfully', volunteer_id: volunteerId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get donations by user (My Donations)
// @route   GET /api/donations/my
// @access  Private
export const getMyDonations = async (req, res) => {
    try {
        await markExpiredDonations();
        const userId = req.user.id;
        const role = req.user.role;
        let query = '';

        const baseQuery = `
            SELECT 
                d.*, 
                u1.name as donor, 
                u1.phone as donor_phone,
                u2.name as receiver, 
                u2.phone as receiver_phone,
                u3.name as volunteer
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            LEFT JOIN users u3 ON d.volunteer_id = u3.id
        `;

        if (role === 'donor') {
            query = `${baseQuery} WHERE d.donor_id = ?`;
        } else if (role === 'receiver') {
            query = `${baseQuery} WHERE d.receiver_id = ?`;
        } else if (role === 'volunteer') {
            query = `${baseQuery} WHERE d.volunteer_id = ?`;
        } else {
            return res.status(400).json({ message: 'Invalid role for this route' });
        }

        const [rows] = await db.query(`${query} ORDER BY d.created_at DESC`, [userId]);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get available donations (for Receiver) with filters: food_type, quantity, expiry, distance
// @route   GET /api/donations/available
// @access  Private (Receiver)
export const getAvailableDonations = async (req, res) => {
    try {
        await markExpiredDonations();

        const { food_type, location, expiry, quantity_min, lat, lng, radius_km } = req.query;
        let query = "SELECT d.*, u1.name as donor FROM donations d LEFT JOIN users u1 ON d.donor_id = u1.id WHERE d.status = 'posted' AND d.expiry_time > NOW()";
        let params = [];

        if (food_type) {
            query += " AND d.food_type LIKE ?";
            params.push(`%${food_type}%`);
        }
        if (location) {
            query += " AND d.pickup_location LIKE ?";
            params.push(`%${location}%`);
        }
        if (quantity_min) {
            query += " AND (d.quantity LIKE ? OR d.quantity LIKE ?)";
            params.push(`%${quantity_min}%`, `%${quantity_min} kg%`);
        }
        if (expiry === 'imminent') {
            query += " AND d.expiry_time <= DATE_ADD(NOW(), INTERVAL 24 HOUR) AND d.expiry_time > NOW()";
        }

        query += " ORDER BY d.created_at DESC";
        let [rows] = await db.query(query, params);

        const userLat = lat ? parseFloat(lat) : null;
        const userLng = lng ? parseFloat(lng) : null;
        const radius = radius_km ? parseFloat(radius_km) : null;

        if (userLat != null && userLng != null && rows.length > 0) {
            rows = rows.map((r) => {
                const coords = parseCoordsFromLocation(r.pickup_location);
                const distanceKm = coords ? haversineKm(userLat, userLng, coords.lat, coords.lng) : null;
                return { ...r, distance_km: distanceKm };
            });
            if (radius != null && radius > 0) {
                rows = rows.filter((r) => r.distance_km != null && r.distance_km <= radius);
            }
            rows.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
        }

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Accept a donation (By Receiver)
// @route   PUT /api/donations/:id/accept
// @access  Private (Receiver)
export const acceptDonation = async (req, res) => {
    const donationId = req.params.id;
    const receiverId = req.user.id;

    try {
        // 1. Check if donation exists and is available
        const [donation] = await db.query('SELECT * FROM donations WHERE id = ? AND status = ?', [donationId, 'posted']);
        if (donation.length === 0) {
            return res.status(404).json({ message: 'Donation not found or already unavailable' });
        }

        const donorId = donation[0].donor_id;

        // 2. Update Donation: accept and set receiver only. Volunteer is assigned later by admin from Donation Monitoring.
        await db.query(
            'UPDATE donations SET status = ?, receiver_id = ?, volunteer_id = NULL WHERE id = ?',
            ['accepted', receiverId, donationId]
        );

        // 3. Notifications
        await createNotification(donorId, `Your donation has been accepted! A volunteer will be assigned by admin when ready.`);
        await createNotification(receiverId, `You have successfully accepted the donation. An admin will assign a volunteer for pickup.`);

        res.status(200).json({ message: 'Donation accepted', volunteer_assigned: false });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get available tasks (For Volunteers); includes unassigned + tasks assigned to this volunteer by admin
// @route   GET /api/donations/tasks
// @access  Private (Volunteer)
export const getAvailableTasks = async (req, res) => {
    try {
        await markExpiredDonations();
        const { lat, lng } = req.query;
        const volunteerId = req.user.id;

        // 1) Unassigned tasks (any volunteer can accept)
        const unassignedQuery = `
            SELECT d.*, u1.name as donor, u2.name as receiver
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            WHERE d.status = 'accepted' AND d.volunteer_id IS NULL AND d.expiry_time > NOW()
            ORDER BY d.created_at DESC
        `;
        const [unassignedRows] = await db.query(unassignedQuery);

        // 2) Tasks assigned to this volunteer by admin (status 'posted' = not yet "Ready to Pickup")
        const assignedQuery = `
            SELECT d.*, u1.name as donor, u2.name as receiver
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            WHERE d.volunteer_id = ? AND d.status = 'posted' AND d.expiry_time > NOW()
            ORDER BY d.created_at DESC
        `;
        const [assignedRows] = await db.query(assignedQuery, [volunteerId]);

        let rows = [
            ...unassignedRows.map((r) => ({ ...r, assigned_to_me: false })),
            ...assignedRows.map((r) => ({ ...r, assigned_to_me: true }))
        ];

        const userLat = lat ? parseFloat(lat) : null;
        const userLng = lng ? parseFloat(lng) : null;
        if (userLat != null && userLng != null && rows.length > 0) {
            rows = rows.map((r) => {
                const coords = parseCoordsFromLocation(r.pickup_location);
                const distanceKm = coords ? haversineKm(userLat, userLng, coords.lat, coords.lng) : null;
                return { ...r, distance_km: distanceKm };
            });
            rows.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
        }
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Accept a pickup task (By Volunteer)
// @route   PUT /api/donations/:id/pickup
// @access  Private (Volunteer)
export const acceptTask = async (req, res) => {
    const donationId = req.params.id;
    const volunteerId = req.user.id;

    try {
        // Check if donation is ready for pickup and has no volunteer
        const [donation] = await db.query('SELECT * FROM donations WHERE id = ? AND status = ? AND volunteer_id IS NULL', [donationId, 'accepted']);
        if (donation.length === 0) {
            return res.status(404).json({ message: 'Task not found or already taken' });
        }

        await db.query('UPDATE donations SET volunteer_id = ? WHERE id = ?', [volunteerId, donationId]);

        // Notifications
        await createNotification(donation[0].donor_id, `A volunteer is on their way to pick up your donation.`);
        await createNotification(donation[0].receiver_id, `A volunteer has been assigned to deliver your food.`);
        await createNotification(volunteerId, `You have accepted the pickup task. Please proceed to the location.`);

        const [admins] = await db.query('SELECT id FROM users WHERE role = "admin"');
        for (const admin of admins) {
            await createNotification(admin.id, `A volunteer accepted pickup for Donation #${donationId}.`);
        }

        res.status(200).json({ message: 'Task accepted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Cancel pickup assignment (Volunteer) - only when status is 'posted' (not yet started)
// @route   PUT /api/donations/:id/cancel-pickup
// @access  Private (Volunteer)
export const cancelVolunteerAssignment = async (req, res) => {
    const donationId = req.params.id;
    const volunteerId = req.user.id;

    try {
        const [donation] = await db.query(
            'SELECT id, status, volunteer_id, donor_id, receiver_id FROM donations WHERE id = ?',
            [donationId]
        );
        if (donation.length === 0) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        if (donation[0].volunteer_id !== volunteerId) {
            return res.status(403).json({ message: 'You are not assigned to this task' });
        }
        if (donation[0].status !== 'posted') {
            return res.status(400).json({
                message: 'You can only cancel before starting. Once you have marked pickup, complete the delivery or contact admin.'
            });
        }

        await db.query(
            'UPDATE donations SET volunteer_id = NULL, status = ? WHERE id = ?',
            ['accepted', donationId]
        );

        await createNotification(donation[0].donor_id, `Volunteer has cancelled the pickup for Donation #${donationId}. Admin may assign another volunteer.`);
        if (donation[0].receiver_id) {
            await createNotification(donation[0].receiver_id, `Pickup was cancelled for Donation #${donationId}. Admin will assign a new volunteer.`);
        }

        const [admins] = await db.query('SELECT id FROM users WHERE role = "admin"');
        for (const admin of admins) {
            await createNotification(admin.id, `Volunteer cancelled pickup for Donation #${donationId}. Please assign a new volunteer from Donation Monitoring.`);
        }

        res.status(200).json({ message: 'Pickup cancelled. Task is available for admin to reassign.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get volunteer rewards/stats
// @route   GET /api/donations/rewards
// @access  Private (Volunteer)
export const getVolunteerStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const [rewards] = await db.query('SELECT SUM(points) as totalPoints FROM rewards WHERE volunteer_id = ?', [userId]);
        const [tasks] = await db.query('SELECT COUNT(*) as completedTasks FROM donations WHERE volunteer_id = ? AND status = ?', [userId, 'delivered']);

        res.status(200).json({
            points: rewards[0].totalPoints || 0,
            completedTasks: tasks[0].completedTasks || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Volunteer leaderboard (for gamification)
// @route   GET /api/donations/leaderboard
// @access  Private (Volunteer)
export const getLeaderboard = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT u.id, u.name, COALESCE(SUM(r.points), 0) as points
            FROM users u
            LEFT JOIN rewards r ON u.id = r.volunteer_id
            WHERE u.role = 'volunteer' AND u.is_active = 1
            GROUP BY u.id
            ORDER BY points DESC
            LIMIT 50
        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get receiver reports (date-range stats + donation list for the logged-in receiver)
// @route   GET /api/donations/receiver-reports
// @access  Private (Receiver)
export const getReceiverReports = async (req, res) => {
    try {
        const receiverId = req.user.id;
        const { from, to } = req.query;

        let whereClause = 'WHERE d.receiver_id = ?';
        const params = [receiverId];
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
                   u1.name as donor_name
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            ${whereClause}
            ORDER BY d.created_at DESC
        `, params);

        const total = donations.length;
        const accepted = donations.filter(d => d.status === 'accepted').length;
        const delivered = donations.filter(d => d.status === 'delivered').length;
        const picked = donations.filter(d => d.status === 'picked').length;
        const cancelled = donations.filter(d => d.status === 'cancelled').length;
        const expired = donations.filter(d => d.status === 'expired').length;

        res.status(200).json({
            summary: { total, accepted, delivered, picked, cancelled, expired },
            donations
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get volunteer reports (date-range stats + delivery list for the logged-in volunteer)
// @route   GET /api/donations/volunteer-reports
// @access  Private (Volunteer)
export const getVolunteerReports = async (req, res) => {
    try {
        const volunteerId = req.user.id;
        const { from, to } = req.query;

        let whereClause = 'WHERE d.volunteer_id = ?';
        const params = [volunteerId];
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
                   u1.name as donor_name, u2.name as receiver_name
            FROM donations d
            LEFT JOIN users u1 ON d.donor_id = u1.id
            LEFT JOIN users u2 ON d.receiver_id = u2.id
            ${whereClause}
            ORDER BY d.created_at DESC
        `, params);

        const [rewardRows] = await db.query(
            'SELECT COALESCE(SUM(points), 0) as totalPoints FROM rewards WHERE volunteer_id = ?',
            [volunteerId]
        );

        const total = donations.length;
        const accepted = donations.filter(d => d.status === 'accepted').length;
        const delivered = donations.filter(d => d.status === 'delivered').length;
        const picked = donations.filter(d => d.status === 'picked').length;
        const cancelled = donations.filter(d => d.status === 'cancelled').length;

        res.status(200).json({
            summary: { total, accepted, delivered, picked, cancelled, totalPoints: rewardRows[0].totalPoints || 0 },
            donations
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

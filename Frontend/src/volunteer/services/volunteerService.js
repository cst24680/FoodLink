import api from '../../services/api';

// Get Volunteer Profile
export const getVolunteerProfile = async () => {
    try {
        const res = await api.get('/auth/me');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Update Volunteer Profile
export const updateVolunteerProfile = async (volunteerData) => {
    try {
        const res = await api.put('/auth/me', volunteerData);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get Available Tasks (optional: { lat, lng } for distance sort)
export const getAvailableTasks = async (opts = {}) => {
    try {
        const params = new URLSearchParams();
        if (opts.lat != null) params.set('lat', opts.lat);
        if (opts.lng != null) params.set('lng', opts.lng);
        const q = params.toString();
        const res = await api.get(`/donations/tasks${q ? `?${q}` : ''}`);
        const data = res.data;
        return Array.isArray(data) ? data : [];
    } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Network Error';
        throw new Error(typeof msg === 'string' ? msg : 'Failed to load tasks');
    }
};

// My Tasks (Active/History) - donations assigned to this volunteer
export const getMyTasks = async () => {
    try {
        const res = await api.get('/donations/my');
        const data = res.data;
        return Array.isArray(data) ? data : [];
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get Completed Tasks (Transformed for UI)
export const getTaskHistory = async () => {
    try {
        const tasks = await getMyTasks();
        const delivered = tasks.filter(t => t.status === 'delivered');

        return delivered.map(t => ({
            id: t.id,
            donor: "Donor", // Placeholder or fetch
            receiver: "NGO Connect", // Placeholder
            date: new Date(t.created_at).toLocaleDateString(),
            distance: "3.5 km", // Mock distance
            points: 10 // Awarded points
        }));
    } catch (err) {
        throw err;
    }
};

// Get Single Active Task (Transformed for UI)
// Only tasks after "Ready to Pickup" or self-accepted: status 'accepted' or 'picked'. Admin-assigned (status 'posted') show in Available Tasks until volunteer clicks Ready to Pickup.
export const getActiveTask = async () => {
    try {
        const tasks = await getMyTasks();
        const list = Array.isArray(tasks) ? tasks : [];
        const active = list.find(t => ['accepted', 'picked'].includes(t.status));

        if (!active) return null;

        // step: 0 = go to pickup, 1 = go to drop, 2 = delivered
        const step = active.status === 'picked' ? 1 : active.status === 'delivered' ? 2 : 0;

        // Transform database fields to UI component expectations
        return {
            ...active,
            step,
            foodType: active.food_type,
            foodQuantity: active.quantity,
            donor: active.donor || 'Donor',
            donorPhone: active.donor_phone || null,
            pickupAddress: active.pickup_location,
            receiver: active.receiver || 'NGO Receiver',
            receiverPhone: active.receiver_phone || null,
            dropAddress: active.delivery_location || 'NGO Destination'
        };
    } catch (err) {
        throw err;
    }
};

// Accept a Task
export const acceptTask = async (id) => {
    try {
        const res = await api.put(`/donations/${id}/pickup`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Update Task Status (Picked/Delivered) or confirm Ready to Pickup (assigned task: posted → accepted)
export const updateTaskStatus = async (id, status) => {
    try {
        const res = await api.put(`/donations/${id}`, { status });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Cancel pickup assignment (volunteer was assigned by admin but has not started yet)
export const cancelAssignment = async (id) => {
    try {
        const res = await api.put(`/donations/${id}/cancel-pickup`);
        return res.data;
    } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Failed to cancel';
        throw new Error(typeof msg === 'string' ? msg : 'Failed to cancel');
    }
};

// Leaderboard (real from API)
export const getLeaderboard = async () => {
    try {
        const res = await api.get('/donations/leaderboard');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get Rewards/Stats
export const getVolunteerStats = async () => {
    try {
        const res = await api.get('/donations/rewards');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get Full Rewards/Impact Data (points, rank, badges by delivery count, leaderboard)
export const getRewards = async () => {
    try {
        const stats = await getVolunteerStats();
        const profile = await getVolunteerProfile();
        const points = stats.points || 0;
        const completedDeliveries = stats.completedTasks || 0;

        // Rank by points (for display)
        let rank = 'Bronze';
        let nextRank = 'Silver';
        let threshold = 100;
        if (points >= 500) {
            rank = 'Gold';
            nextRank = 'Platinum';
            threshold = 1000;
        } else if (points >= 100) {
            rank = 'Silver';
            nextRank = 'Gold';
            threshold = 500;
        }
        const progress = Math.min(threshold > 0 ? (points / threshold) * 100 : 0, 100);

        // Badges unlocked by completed deliveries (first delivery = 1, then 5, 10, 25, 50)
        const BADGE_DEFINITIONS = [
            { name: 'First Delivery', deliveriesRequired: 1, color: '#2e7d32' },
            { name: 'Helper', deliveriesRequired: 5, color: '#1976d2' },
            { name: 'Impact Maker', deliveriesRequired: 10, color: '#7b1fa2' },
            { name: 'Super Volunteer', deliveriesRequired: 25, color: '#ed6c02' },
            { name: 'Hero', deliveriesRequired: 50, color: '#c62828' }
        ];
        const badges = BADGE_DEFINITIONS.map((b) => ({
            name: b.name,
            unlocked: completedDeliveries >= b.deliveriesRequired,
            limit: b.deliveriesRequired,
            color: b.color
        }));

        let leaderboard = [];
        try {
            const lb = await getLeaderboard();
            leaderboard = (lb || []).map((u) => ({
                name: u.id === profile?.id ? `${u.name} (You)` : u.name,
                points: u.points || 0
            }));
        } catch {
            leaderboard = [{ name: `${profile?.name || 'You'} (You)`, points }];
        }

        return {
            points,
            completedDeliveries,
            rank,
            nextRank,
            progress,
            threshold,
            badges,
            leaderboard
        };
    } catch (err) {
        throw err;
    }
};

// Get Notifications
export const getNotifications = async () => {
    try {
        const res = await api.get('/notifications');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Mark Notification as Read
export const markNotificationRead = async (id) => {
    try {
        const res = await api.put(`/notifications/${id}/read`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get volunteer reports (date-range summary + delivery list)
export const getVolunteerReports = async (from, to) => {
    try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        const q = params.toString();
        const res = await api.get(`/donations/volunteer-reports${q ? `?${q}` : ''}`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

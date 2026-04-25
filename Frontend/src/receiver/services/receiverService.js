import api from '../../services/api';

// Get Receiver Profile
export const getReceiverProfile = async () => {
    try {
        const res = await api.get('/auth/me');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Update Receiver Profile (Placeholder)
export const updateReceiverProfile = async (data) => {
    // Similar to donor, we use getReceiverProfile or a future update endpoint
    return getReceiverProfile();
};

// Get Available Donations (for Receiver) – only send non-empty filter params
export const getAvailableFood = async (filters = {}) => {
    try {
        const params = {};
        if (filters.food_type && String(filters.food_type).trim()) params.food_type = String(filters.food_type).trim();
        if (filters.location && String(filters.location).trim()) params.location = String(filters.location).trim();
        if (filters.expiry && String(filters.expiry).trim()) params.expiry = String(filters.expiry).trim();
        if (filters.lat != null && String(filters.lat).trim()) params.lat = String(filters.lat).trim();
        if (filters.lng != null && String(filters.lng).trim()) params.lng = String(filters.lng).trim();
        if (filters.radius_km != null && String(filters.radius_km).trim()) params.radius_km = String(filters.radius_km).trim();
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `/donations/available?${queryString}` : '/donations/available';
        const res = await api.get(url);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Accept Donation
export const acceptDonation = async (id) => {
    try {
        const res = await api.put(`/donations/${id}/accept`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get Receiver History (Accepted Donations)
export const getReceiverHistory = async () => {
    try {
        const res = await api.get('/donations/my');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Aliases for Dashboard compatibility
export const getAcceptedDonations = getReceiverHistory;
export const getDonationHistory = getReceiverHistory;

export const getReceiverStats = async () => {
    const history = await getReceiverHistory();
    const available = await getAvailableFood();
    return {
        availableFood: available.length,
        acceptedCount: history.length,
        completedCount: history.filter(d => d.status === 'delivered').length,
        foodReceived: `${history.reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0)} kg`
    };
};

export const getNotifications = async () => {
    try {
        const res = await api.get('/notifications');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get receiver reports (date-range summary + donation list)
export const getReceiverReports = async (from, to) => {
    try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        const q = params.toString();
        const res = await api.get(`/donations/receiver-reports${q ? `?${q}` : ''}`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};


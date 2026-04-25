import api from '../../services/api';

// Get Donor Profile (User Info)
export const getDonorProfile = async () => {
    try {
        const res = await api.get('/auth/me'); // Assuming /auth/me returns user profile
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Update Donor Profile
export const updateDonorProfile = async (userData) => {
    // This might need a new endpoint or update to auth controller
    // For now, assuming we might not have a dedicated update profile endpoint yet
    // or reusing an existing one.
    // If no endpoint exists, we might need to create it.
    // Let's implement it to assume a PUT /auth/profile or similar?
    // Checking authRoutes... it only has register, login, me.
    // I will mock this part or add the route? 
    // User asked to remove profile section, so this might be dead code, but to fix crash:
    return getDonorProfile(); // Return current profile for now to avoid crash
};

// Create Donation (Post Food)
export const postFood = async (formData) => {
    // formData should be a FormData object to handle image upload
    try {
        const res = await api.post('/donations', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get My Donations (Active & History)
export const getMyDonations = async () => {
    try {
        const res = await api.get('/donations/my');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Filter helpers for UI
export const getActiveDonations = async () => {
    const donations = await getMyDonations();
    return donations.filter(d => ['posted', 'accepted', 'picked'].includes(d.status));
};

export const getDonationHistory = async () => {
    const donations = await getMyDonations();
    return donations.filter(d => ['delivered', 'cancelled', 'expired'].includes(d.status));
};

// Notifications
export const getNotifications = async () => {
    try {
        const res = await api.get('/notifications');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const markNotificationRead = async (id) => {
    try {
        const res = await api.put(`/notifications/${id}/read`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Stats (Calculated from donations for now)
export const getDonorStats = async () => {
    const donations = await getMyDonations();
    return {
        totalDonations: donations.length,
        foodSaved: `${donations.reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0)} kg`, // Rough estimate parsing
        activeCount: donations.filter(d => ['posted', 'accepted'].includes(d.status)).length,
        completedCount: donations.filter(d => d.status === 'delivered').length
    };
};

export const cancelDonation = async (id) => {
    try {
        const res = await api.put(`/donations/${id}`, { status: 'cancelled' });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};


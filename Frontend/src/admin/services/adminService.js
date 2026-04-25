import api from '../../services/api';

// --- Service Methods ---

export const getDashboardStats = async () => {
    try {
        const res = await api.get('/admin/stats');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getAllUsers = async (role = '') => {
    try {
        const url = role ? `/admin/users/${role}` : '/admin/users';
        const res = await api.get(url);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getPendingNGOs = async () => {
    try {
        const res = await api.get('/admin/users/receiver');
        return res.data.filter(
            user => (user.is_verified === 0 || user.is_verified === false) || (user.is_active === 0 || user.is_active === false)
        );
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const approveNGO = async (userId) => {
    try {
        const res = await api.put(`/admin/users/${userId}/verify`, { is_verified: true });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const rejectNGO = async (userId) => {
    try {
        // For now, rejection just keeps them unverified or we can delete/block.
        const res = await api.put(`/admin/users/${userId}/verify`, { is_verified: false });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getPendingVolunteers = async () => {
    try {
        const res = await api.get('/admin/users/volunteer');
        return res.data.filter(user => user.is_active === 0 || user.is_active === false);
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const approveVolunteer = async (userId) => {
    try {
        const res = await api.put(`/admin/users/${userId}/verify-volunteer`, { approved: true });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const rejectVolunteer = async (userId) => {
    try {
        const res = await api.put(`/admin/users/${userId}/verify-volunteer`, { approved: false });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getReports = async (fromDate, toDate) => {
    try {
        const params = {};
        if (fromDate) params.from = fromDate;
        if (toDate) params.to = toDate;
        const res = await api.get('/admin/reports', { params });
        const trends = (res.data || []).map(item => ({ date: item.month, value: item.total_donations }));
        const latest = res.data?.[0] || { total_donations: 0, delivered_count: 0, cancelled_count: 0 };

        return {
            summary: {
                totalDonations: latest.total_donations,
                successfulDeliveries: latest.delivered_count,
                cancelledRequests: latest.cancelled_count
            },
            trends: trends.reverse()
        };
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const exportReportsExcel = async () => {
    try {
        const res = await api.get('/admin/reports/export', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'donations-report.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (err) {
        throw err.response ? err.response.data : new Error('Export failed');
    }
};

export const getComplaints = async () => {
    try {
        const res = await api.get('/complaints/admin');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const resolveComplaint = async (id) => {
    try {
        const res = await api.put(`/complaints/${id}/resolve`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getAllDonations = async () => {
    try {
        const res = await api.get('/donations');
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getVolunteers = async () => {
    try {
        const res = await api.get('/admin/users/volunteer');
        return res.data || [];
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const assignVolunteerToDonation = async (donationId, volunteerId) => {
    try {
        const res = await api.put(`/donations/${donationId}/assign-volunteer`, { volunteer_id: volunteerId });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const submitComplaint = async (complaintData) => {
    try {
        const res = await api.post('/complaints', complaintData);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const getPlatformSettings = async () => {
    // Current backend doesn't have settings, using mock/placeholder
    return {
        enableDonations: true,
        maintenanceMode: false,
        adminEmail: "admin@test.com",
        lastBackup: new Date().toLocaleString()
    };
};

export const updateUser = async (userId, userData) => {
    try {
        const res = await api.put(`/admin/users/${userId}`, userData);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const updateUserStatus = async (userId, status) => {
    try {
        const res = await api.put(`/admin/users/${userId}/status`, { status });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

export const deleteUser = async (userId) => {
    try {
        const res = await api.delete(`/admin/users/${userId}`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Get individual user report (admin views a specific donor/receiver/volunteer's report)
export const getIndividualReport = async (userId, from, to) => {
    try {
        const params = {};
        if (from) params.from = from;
        if (to) params.to = to;
        const res = await api.get(`/admin/reports/user/${userId}`, { params });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};


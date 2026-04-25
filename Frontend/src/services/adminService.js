import api from './api';

// Get users by role (Donor, Receiver, Volunteer)
export const getUsersByRole = async (role) => {
    try {
        const res = await api.get(`/admin/users/${role}`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Activate / Deactivate User
export const updateUserStatus = async (id, isActive) => {
    try {
        const res = await api.put(`/admin/users/${id}/status`, { is_active: isActive });
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

// Delete User
export const deleteUser = async (id) => {
    try {
        const res = await api.delete(`/admin/users/${id}`);
        return res.data;
    } catch (err) {
        throw err.response ? err.response.data : new Error('Network Error');
    }
};

import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Box sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>
            <Typography variant="h6">Welcome, {user?.name}</Typography>
            <Typography paragraph>Manage users and platform activity.</Typography>
            <Button variant="contained" color="secondary" onClick={handleLogout}>Logout</Button>
        </Box>
    );
};

export default AdminDashboard;

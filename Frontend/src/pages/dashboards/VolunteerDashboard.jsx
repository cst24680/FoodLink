import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const VolunteerDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Box sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>Volunteer Dashboard</Typography>
            <Typography variant="h6">Welcome, {user?.name}</Typography>
            <Typography paragraph>Find tasks and help deliver food.</Typography>
            <Button variant="contained" color="secondary" onClick={handleLogout}>Logout</Button>
        </Box>
    );
};

export default VolunteerDashboard;

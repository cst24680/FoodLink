import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DonorDashboard from '../pages/DonorDashboard';
import DonorProfile from '../pages/DonorProfile';
import EditProfile from '../pages/EditProfile';
import PostFood from '../pages/PostFood';
import ActiveDonations from '../pages/ActiveDonations';
import DonationHistory from '../pages/DonationHistory';
import Notifications from '../pages/Notifications';
import DonorSidebar from '../components/DonorSidebar';
import DonorHeader from '../components/DonorHeader';
import { Box, Toolbar, CssBaseline } from '@mui/material';

const drawerWidth = 260;

const DonorRoutes = () => {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <DonorHeader handleDrawerToggle={handleDrawerToggle} />
            <DonorSidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, sm: 3 },
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    bgcolor: '#f8f9fa',
                    minHeight: '100vh'
                }}
            >
                <Toolbar />
                <Routes>
                    <Route path="dashboard" element={<DonorDashboard />} />
                    <Route path="profile" element={<DonorProfile />} />
                    <Route path="edit-profile" element={<EditProfile />} />
                    <Route path="post-food" element={<PostFood />} />
                    <Route path="active-donations" element={<ActiveDonations />} />
                    <Route path="history" element={<DonationHistory />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>
            </Box>
        </Box>
    );
};

export default DonorRoutes;

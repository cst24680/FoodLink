import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ReceiverDashboard from '../pages/ReceiverDashboard';
import ReceiverProfile from '../pages/ReceiverProfile';
import EditReceiverProfile from '../pages/EditReceiverProfile';
import AvailableFood from '../pages/AvailableFood';
import AcceptedDonations from '../pages/AcceptedDonations';
import DonationHistory from '../pages/DonationHistory';
import ReceiverReports from '../pages/ReceiverReports';
import Notifications from '../pages/Notifications';
import ReceiverSidebar from '../components/ReceiverSidebar';
import ReceiverHeader from '../components/ReceiverHeader';
import { Box, Toolbar, CssBaseline } from '@mui/material';

const drawerWidth = 260;

const ReceiverRoutes = () => {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <ReceiverHeader handleDrawerToggle={handleDrawerToggle} />
            <ReceiverSidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />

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
                    <Route path="dashboard" element={<ReceiverDashboard />} />
                    <Route path="profile" element={<ReceiverProfile />} />
                    <Route path="edit-profile" element={<EditReceiverProfile />} />
                    <Route path="available-food" element={<AvailableFood />} />
                    <Route path="accepted-donations" element={<AcceptedDonations />} />
                    <Route path="history" element={<DonationHistory />} />
                    <Route path="reports" element={<ReceiverReports />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>
            </Box>
        </Box>
    );
};

export default ReceiverRoutes;

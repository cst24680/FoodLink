import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from '../pages/AdminDashboard';
import UserManagement from '../pages/UserManagement';
import NGOApproval from '../pages/NGOApproval';
import VolunteerApproval from '../pages/VolunteerApproval';
import DonationMonitoring from '../pages/DonationMonitoring';
import Reports from '../pages/Reports';
import Complaints from '../pages/Complaints';
import SystemSettings from '../pages/SystemSettings';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';
import { Box, Toolbar, CssBaseline } from '@mui/material';

const drawerWidth = 260;

const AdminRoutes = () => {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8f9fa' }}>
            <CssBaseline />
            <AdminHeader handleDrawerToggle={handleDrawerToggle} />
            <AdminSidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, sm: 3 },
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                }}
            >
                <Toolbar /> {/* Top padding for header */}
                <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<UserManagement />} />
                    <Route path="approvals" element={<NGOApproval />} />
                    <Route path="volunteer-approvals" element={<VolunteerApproval />} />
                    <Route path="donations" element={<DonationMonitoring />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="complaints" element={<Complaints />} />
                    <Route path="settings" element={<SystemSettings />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>
            </Box>
        </Box>
    );
};

export default AdminRoutes;

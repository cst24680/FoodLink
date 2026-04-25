
import React, { useState } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Box, CssBaseline, useMediaQuery, useTheme } from '@mui/material';

// Components
import VolunteerSidebar from '../components/VolunteerSidebar';
import VolunteerHeader from '../components/VolunteerHeader';

// Pages
import VolunteerDashboard from '../pages/VolunteerDashboard';
import AvailableTasks from '../pages/AvailableTasks';
import ActiveTask from '../pages/ActiveTask';
import TaskHistory from '../pages/TaskHistory';
import Rewards from '../pages/Rewards';
import VolunteerReports from '../pages/VolunteerReports';
import Notifications from '../pages/Notifications';

const VolunteerLayout = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8f9fa' }}>
            <CssBaseline />

            <VolunteerSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <VolunteerHeader onMenuClick={toggleSidebar} />

                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        p: { xs: 2, sm: 3, md: 4 },
                        width: '100%',
                        maxWidth: '1400px',
                        mx: 'auto'
                    }}
                >
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
};

const VolunteerRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<VolunteerLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<VolunteerDashboard />} />
                <Route path="available-tasks" element={<AvailableTasks />} />
                <Route path="active-task" element={<ActiveTask />} />
                <Route path="history" element={<TaskHistory />} />
                <Route path="rewards" element={<Rewards />} />
                <Route path="reports" element={<VolunteerReports />} />
                <Route path="notifications" element={<Notifications />} />
            </Route>
        </Routes>
    );
};

export default VolunteerRoutes;

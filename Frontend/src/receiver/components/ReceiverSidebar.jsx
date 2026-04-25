import React, { useState } from 'react';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Toolbar,
    Typography
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Restaurant as FoodIcon,
    CheckCircle as AcceptedIcon,
    History as HistoryIcon,
    Notifications as NotificationsIcon,
    ReportProblem as ReportIcon,
    Assessment as ReportsIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ComplaintDialog from '../../components/ComplaintDialog';

const drawerWidth = 260;

const ReceiverSidebar = ({ mobileOpen, handleDrawerToggle }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();
    const [complaintOpen, setComplaintOpen] = useState(false);

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/receiver/dashboard' },
        { text: 'Available Food', icon: <FoodIcon />, path: '/receiver/available-food' },
        { text: 'Accepted Donations', icon: <AcceptedIcon />, path: '/receiver/accepted-donations' },
        { text: 'Donation History', icon: <HistoryIcon />, path: '/receiver/history' },
        { text: 'Reports', icon: <ReportsIcon />, path: '/receiver/reports' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const drawer = (
        <div>
            <Toolbar>
                <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
                    NGO Connect
                </Typography>
            </Toolbar>
            <Divider />
            <List>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding>
                        <ListItemButton
                            selected={location.pathname === item.path}
                            onClick={() => navigate(item.path)}
                            sx={{
                                borderRadius: 2,
                                mx: 1,
                                my: 0.5,
                                '&.Mui-selected': { bgcolor: 'secondary.light', color: 'secondary.main' }
                            }}
                        >
                            <ListItemIcon sx={{ color: location.pathname === item.path ? 'secondary.main' : 'inherit' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            <Divider sx={{ mt: 'auto' }} />
            <List>
                <ListItem disablePadding>
                    <ListItemButton onClick={() => setComplaintOpen(true)} sx={{ borderRadius: 2, mx: 1 }}>
                        <ListItemIcon><ReportIcon /></ListItemIcon>
                        <ListItemText primary="Report Issue" />
                    </ListItemButton>
                </ListItem>
                
                <ListItem disablePadding>
                    <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, mx: 1 }}>
                        <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
                        <ListItemText primary="Logout" sx={{ color: 'error.main' }} />
                    </ListItemButton>
                </ListItem>
            </List>
            <ComplaintDialog open={complaintOpen} onClose={() => setComplaintOpen(false)} />
        </div>
    );


    return (
        <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={handleDrawerToggle}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', sm: 'none' },
                    '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                }}
            >
                {drawer}
            </Drawer>
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: 'none', sm: 'block' },
                    '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid #e0e0e0' },
                }}
                open
            >
                {drawer}
            </Drawer>
        </Box>
    );
};

export default ReceiverSidebar;

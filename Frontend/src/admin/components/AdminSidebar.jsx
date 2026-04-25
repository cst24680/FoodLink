import React from 'react';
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
    Typography,
    alpha,
    useTheme
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    VerifiedUser as ApprovalIcon,
    HowToReg as VolunteerApprovalIcon,
    Assessment as DonationIcon,
    Analytics as ReportsIcon,
    Error as ComplaintIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 260;

const AdminSidebar = ({ mobileOpen, handleDrawerToggle }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();
    const theme = useTheme();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
        { text: 'User Management', icon: <PeopleIcon />, path: '/admin/users' },
        { text: 'NGO Approvals', icon: <ApprovalIcon />, path: '/admin/approvals' },
        { text: 'Volunteer Approvals', icon: <VolunteerApprovalIcon />, path: '/admin/volunteer-approvals' },
        { text: 'Donation Monitor', icon: <DonationIcon />, path: '/admin/donations' },
        { text: 'Reports & Analytics', icon: <ReportsIcon />, path: '/admin/reports' },
        { text: 'Complaints', icon: <ComplaintIcon />, path: '/admin/complaints' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Toolbar sx={{ justifyContent: 'center', py: 2 }}>
                <Box sx={{
                    bgcolor: 'secondary.main',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', letterSpacing: 1 }}>
                        ADMIN
                    </Typography>
                </Box>
            </Toolbar>
            <Divider />
            <List sx={{ px: 1.5, py: 2 }}>
                {menuItems.map((item) => {
                    const active = location.pathname === item.path;
                    return (
                        <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                                selected={active}
                                onClick={() => navigate(item.path)}
                                sx={{
                                    borderRadius: 2,
                                    '&.Mui-selected': {
                                        bgcolor: alpha(theme.palette.secondary.main, 0.1),
                                        color: 'secondary.main',
                                        '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.15) }
                                    },
                                    '&:hover': { bgcolor: alpha(theme.palette.grey[500], 0.05) }
                                }}
                            >
                                <ListItemIcon sx={{ color: active ? 'secondary.main' : 'inherit', minWidth: 40 }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontSize: '0.9rem',
                                        fontWeight: active ? 'bold' : 'medium'
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
            <Box sx={{ mt: 'auto', p: 2 }}>
                <ListItem disablePadding>
                    <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, color: 'error.main', '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.05) } }}>
                        <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
                        <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 'bold' }} />
                    </ListItemButton>
                </ListItem>
            </Box>
        </Box>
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
                    '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid #e0e0e0', bgcolor: '#fcfcfc' },
                }}
                open
            >
                {drawer}
            </Drawer>
        </Box>
    );
};

export default AdminSidebar;

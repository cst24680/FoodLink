
import React, { useState } from 'react';
import {
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Box,
    Typography,
    Divider,
    Avatar,
    Badge,
    useTheme,
    useMediaQuery
} from '@mui/material';
import {
    Dashboard as DashIcon,
    Person as ProfileIcon,
    Assignment as TasksIcon,
    LocalShipping as DeliveryIcon,
    History as HistoryIcon,
    MilitaryTech as RewardIcon,
    Assessment as ReportsIcon,
    Notifications as NotificationIcon,
    ReportProblem as ReportIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ComplaintDialog from '../../components/ComplaintDialog';

const drawerWidth = 280;

const menuItems = [
    { text: 'Dashboard', icon: <DashIcon />, path: '/volunteer/dashboard' },
    { text: 'Available Tasks', icon: <TasksIcon />, path: '/volunteer/available-tasks' },
    { text: 'Active Task', icon: <DeliveryIcon />, path: '/volunteer/active-task' },
    { text: 'Task History', icon: <HistoryIcon />, path: '/volunteer/history' },
    { text: 'Rewards', icon: <RewardIcon />, path: '/volunteer/rewards' },
    { text: 'Reports', icon: <ReportsIcon />, path: '/volunteer/reports' },
];

const VolunteerSidebar = ({ open, onClose }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const location = useLocation();
    const navigate = useNavigate();
    const { logout, user } = useAuth();
    const [complaintOpen, setComplaintOpen] = useState(false);

    const handleNavigation = (path) => {
        navigate(path);
        if (isMobile) onClose();
    };

    const drawerContent = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
            <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: theme.palette.secondary.main, width: 45, height: 45 }}>V</Avatar>
                <Box>
                    <Typography variant="subtitle1" fontWeight="bold">Volunteer Portal</Typography>
                    <Typography variant="caption" color="text.secondary">Impact Member</Typography>
                </Box>
            </Box>

            <Divider />

            <List sx={{ px: 2, py: 2, flexGrow: 1 }}>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton
                            selected={location.pathname === item.path}
                            onClick={() => handleNavigation(item.path)}
                            sx={{
                                borderRadius: 2,
                                '&.Mui-selected': {
                                    bgcolor: 'secondary.light',
                                    color: 'secondary.main',
                                    '& .MuiListItemIcon-root': { color: 'secondary.main' },
                                    '&:hover': { bgcolor: 'secondary.light' }
                                }
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 45 }}>
                                {item.badge ? (
                                    <Badge color="error" variant="dot">
                                        {item.icon}
                                    </Badge>
                                ) : (
                                    item.icon
                                )}
                            </ListItemIcon>
                            <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            <Divider />

            <List sx={{ px: 2, py: 2 }}>
                <ListItem disablePadding sx={{ mb: 1 }}>
                    <ListItemButton onClick={() => setComplaintOpen(true)} sx={{ borderRadius: 2 }}>
                        <ListItemIcon sx={{ minWidth: 45 }}>
                            <ReportIcon />
                        </ListItemIcon>
                        <ListItemText primary="Report Issue" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }} />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton onClick={() => {
                        logout();
                        navigate('/login');
                    }} sx={{ borderRadius: 2, color: 'error.main' }}>
                        <ListItemIcon sx={{ minWidth: 45, color: 'error.main' }}>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }} />
                    </ListItemButton>
                </ListItem>
            </List>
            <ComplaintDialog open={complaintOpen} onClose={() => setComplaintOpen(false)} />
        </Box>
    );

    return (
        <Drawer
            variant={isMobile ? "temporary" : "permanent"}
            open={open}
            onClose={onClose}
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    boxShadow: isMobile ? theme.shadows[10] : 'none'
                },
            }}
        >
            {drawerContent}
        </Drawer>
    );
};

export default VolunteerSidebar;

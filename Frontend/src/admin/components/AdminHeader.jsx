import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Avatar, Box, Badge, InputBase, alpha, styled } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import NotificationPopover from '../../components/NotificationPopover';

const drawerWidth = 260;

const AdminHeader = ({ handleDrawerToggle }) => {
    const { user } = useAuth();

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                width: { sm: `calc(100% - ${drawerWidth}px)` },
                ml: { sm: `${drawerWidth}px` },
                bgcolor: 'background.paper',
                color: 'text.primary',
                borderBottom: '1px solid #e0e0e0',
                zIndex: (theme) => theme.zIndex.drawer + 1
            }}
        >
            <Toolbar>
                <IconButton
                    color="inherit"
                    aria-label="open drawer"
                    edge="start"
                    onClick={handleDrawerToggle}
                    sx={{ mr: 2, display: { sm: 'none' } }}
                >
                    <MenuIcon />
                </IconButton>

                <Typography variant="h6" noWrap sx={{ fontWeight: 'bold', display: { xs: 'none', sm: 'block' } }}>
                    Food Link Platform
                </Typography>

                <Box sx={{ flexGrow: 1 }} />

                <NotificationPopover />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="subtitle2" sx={{ lineHeight: 1, fontWeight: 'bold' }}>
                            {user?.name || 'Administrator'}
                        </Typography>
                        <Typography variant="caption" color="secondary" fontWeight="medium">
                            Super Admin
                        </Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: 'secondary.main', width: 40, height: 40, border: '2px solid white', boxShadow: '0 0 0 2px #e0e0e0' }}>
                        {user?.name?.charAt(0) || 'A'}
                    </Avatar>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default AdminHeader;

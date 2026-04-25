import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Avatar, Box, Badge } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import NotificationPopover from '../../components/NotificationPopover';

const drawerWidth = 260;

const ReceiverHeader = ({ handleDrawerToggle }) => {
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
                borderBottom: '1px solid #e0e0e0'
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
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" noWrap sx={{ fontWeight: 'medium' }}>
                        NGO Dashboard
                    </Typography>
                </Box>
                <NotificationPopover />
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ textAlign: 'right', mr: 1, display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="subtitle2" sx={{ lineHeight: 1 }}>
                            {user?.name || 'NGO Partner'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Authorized Receiver
                        </Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: 'secondary.main' }}>
                        {user?.name?.charAt(0) || 'N'}
                    </Avatar>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default ReceiverHeader;

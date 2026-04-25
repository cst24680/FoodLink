import React from 'react';
import { AppBar, Toolbar, IconButton, Typography, Avatar, Box } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import NotificationPopover from '../../components/NotificationPopover';

const drawerWidth = 260;

const DonorHeader = ({ handleDrawerToggle }) => {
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
                    <Typography variant="h6" noWrap>
                        Dashboard
                    </Typography>
                </Box>
                <NotificationPopover />
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="subtitle2" sx={{ mr: 1, display: { xs: 'none', sm: 'block' } }}>
                        {user?.name || 'Donor'}
                    </Typography>
                    <Avatar sx={{ bgcolor: 'secondary.main' }}>
                        {user?.name?.charAt(0) || 'D'}
                    </Avatar>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default DonorHeader;

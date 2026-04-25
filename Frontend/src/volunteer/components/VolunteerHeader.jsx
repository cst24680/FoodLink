
import React from 'react';
import {
    AppBar,
    Toolbar,
    IconButton,
    Typography,
    Box,
    Badge,
    Avatar,
    Tooltip
} from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import NotificationPopover from '../../components/NotificationPopover';

const VolunteerHeader = ({ onMenuClick }) => {
    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
                color: 'text.primary',
                zIndex: (theme) => theme.zIndex.drawer + 1
            }}
        >
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={onMenuClick}
                        sx={{ mr: 2, display: { md: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', letterSpacing: 0.5 }}>
                        Food<span style={{ color: '#4caf50' }}>Link</span>
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                    <NotificationPopover />
                    <Avatar
                        sx={{
                            width: 35,
                            height: 35,
                            bgcolor: 'secondary.main',
                            fontSize: '0.9rem',
                            cursor: 'pointer'
                        }}
                    >
                        SJ
                    </Avatar>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default VolunteerHeader;

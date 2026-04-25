import React, { useState, useEffect } from 'react';
import {
    Popover,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    Divider,
    IconButton,
    Badge,
    Skeleton,
    alpha,
    Button
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    Circle as UnreadIcon,
    DoneAll as ReadIcon
} from '@mui/icons-material';
import api from '../services/api';

const NotificationPopover = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
            setUnreadCount(res.data.filter(n => !n.is_read).length);
        } catch (err) {
            console.error('Failed to fetch notifications', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Polling for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleMarkRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark notification as read', err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const unread = notifications.filter(n => !n.is_read);
            for (const n of unread) {
                await api.put(`/notifications/${n.id}/read`);
            }
            setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all as read', err);
        }
    };

    const open = Boolean(anchorEl);
    const id = open ? 'notification-popover' : undefined;

    return (
        <>
            <IconButton color="inherit" onClick={handleClick} sx={{ mr: 2 }}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        width: 320,
                        maxHeight: 400,
                        borderRadius: 2,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }
                }}
            >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" fontWeight="bold">Notifications</Typography>
                    <Button size="small" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
                        Mark all read
                    </Button>
                </Box>
                <Divider />
                <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {loading ? (
                        <List sx={{ p: 0 }}>
                            {[1, 2, 3].map((i) => (
                                <ListItem key={i} sx={{ p: 2 }}>
                                    <ListItemText
                                        primary={<Skeleton width="80%" />}
                                        secondary={<Skeleton width="40%" />}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    ) : notifications.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">No notifications</Typography>
                        </Box>
                    ) : (
                        <List sx={{ p: 0 }}>
                            {notifications.map((note) => (
                                <ListItem
                                    key={note.id}
                                    sx={{
                                        p: 2,
                                        bgcolor: note.is_read ? 'transparent' : alpha('#1976d2', 0.05),
                                        '&:hover': { bgcolor: alpha('#000', 0.02) },
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => !note.is_read && handleMarkRead(note.id)}
                                >
                                    <ListItemText
                                        primary={note.message}
                                        secondary={new Date(note.created_at).toLocaleString()}
                                        primaryTypographyProps={{
                                            variant: 'body2',
                                            fontWeight: note.is_read ? 400 : 700
                                        }}
                                        secondaryTypographyProps={{ variant: 'caption' }}
                                    />
                                    {!note.is_read && <UnreadIcon sx={{ fontSize: 10, color: 'primary.main', ml: 1 }} />}
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Box>
            </Popover>
        </>
    );
};

export default NotificationPopover;

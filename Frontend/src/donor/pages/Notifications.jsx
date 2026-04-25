import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Paper, Skeleton, Badge } from '@mui/material';
import { Notifications as NotificationsIcon } from '@mui/icons-material';
import { getNotifications } from '../services/donorService';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const data = await getNotifications();
                setNotifications(data);
            } catch (error) {
                console.error("Error fetching notifications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Notifications</Typography>

            {loading ? (
                <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', p: 2 }}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={70} sx={{ mb: 2 }} />
                    ))}
                </Paper>
            ) : (
                <Paper elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
                    <List>
                        {notifications.length > 0 ? notifications.map((notif) => (
                            <ListItem key={notif.id} divider alignItems="flex-start">
                                <ListItemText
                                    primary={
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1" fontWeight={notif.read ? 'normal' : 'bold'}>
                                                {notif.message}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {notif.date}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </ListItem>
                        )) : (
                            <ListItem>
                                <ListItemText primary="No notifications" />
                            </ListItem>
                        )}
                    </List>
                </Paper>
            )}
        </Box>
    );
};

export default Notifications;

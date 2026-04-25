import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Paper, Skeleton, Divider, Avatar } from '@mui/material';
import { Notifications as NotificationsIcon, Info as InfoIcon } from '@mui/icons-material';
import { getNotifications } from '../services/receiverService';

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
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Alerts & Notifications</Typography>

            {loading ? (
                <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={80} sx={{ mb: 2 }} />
                    ))}
                </Paper>
            ) : (
                <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
                    <List sx={{ p: 0 }}>
                        {notifications.length > 0 ? notifications.map((notif, index) => (
                            <React.Fragment key={notif.id}>
                                <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                                    <Avatar sx={{ mr: 2, bgcolor: notif.read ? 'grey.300' : 'primary.light' }}>
                                        <InfoIcon sx={{ color: notif.read ? 'grey.600' : 'primary.main' }} />
                                    </Avatar>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="body1" sx={{ fontWeight: notif.read ? 'normal' : 'bold' }}>
                                                    {notif.message}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {notif.date}
                                                </Typography>
                                            </Box>
                                        }
                                        secondary="Food Link Waste Reduction System"
                                    />
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        )) : (
                            <ListItem>
                                <ListItemText primary="No notifications for your NGO yet." />
                            </ListItem>
                        )}
                    </List>
                </Paper>
            )}
        </Box>
    );
};

export default Notifications;

import React, { useEffect, useState } from 'react';
import { Grid, Typography, Box, Skeleton, Paper, Divider, List, ListItem, ListItemText } from '@mui/material';
import {
    Fastfood as FoodIcon,
    Handshake as HandshakeIcon,
    LocalShipping as DeliveryIcon,
    Scale as ScaleIcon
} from '@mui/icons-material';
import StatsCard from '../components/StatsCard';
import DonationTable from '../components/DonationTable';
import { getReceiverStats, getAcceptedDonations, getNotifications } from '../services/receiverService';

const ReceiverDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentAccepted, setRecentAccepted] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, acceptedData, notifData] = await Promise.all([
                    getReceiverStats(),
                    getAcceptedDonations(),
                    getNotifications()
                ]);
                setStats(statsData);
                setRecentAccepted(acceptedData.slice(0, 5));
                setNotifications(notifData.slice(0, 3));
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={200} /> : "NGO Overview"}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {[1, 2, 3, 4].map((i) => (
                    <Grid item xs={12} sm={6} md={3} key={i}>
                        {loading ? (
                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 4 }} />
                        ) : (
                            i === 1 ? (
                                <StatsCard
                                    title="Available Food"
                                    value={stats?.availableFood || 0}
                                    icon={<FoodIcon />}
                                    color="primary"
                                />
                            ) : i === 2 ? (
                                <StatsCard
                                    title="Accepted"
                                    value={stats?.acceptedCount || 0}
                                    icon={<HandshakeIcon />}
                                    color="info"
                                />
                            ) : i === 3 ? (
                                <StatsCard
                                    title="Completed"
                                    value={stats?.completedCount || 0}
                                    icon={<DeliveryIcon />}
                                    color="success"
                                />
                            ) : (
                                <StatsCard
                                    title="Total Received"
                                    value={stats?.foodReceived || '0 kg'}
                                    icon={<ScaleIcon />}
                                    color="warning"
                                />
                            )
                        )}
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 'medium' }}>
                        {loading ? <Skeleton width={300} /> : "Recent Accepted Donations"}
                    </Typography>
                    {loading ? (
                        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                            {[1, 2].map((i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)}
                        </Box>
                    ) : (
                        <DonationTable donations={recentAccepted} />
                    )}
                </Grid>
                <Grid item xs={12} md={4}>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 'medium' }}>
                        {loading ? <Skeleton width={150} /> : "Latest Alerts"}
                    </Typography>
                    <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                        <List sx={{ py: 0 }}>
                            {loading ? (
                                [1, 2, 3].map((i) => (
                                    <ListItem key={i} sx={{ px: 0 }}>
                                        <ListItemText primary={<Skeleton />} secondary={<Skeleton width="40%" />} />
                                    </ListItem>
                                ))
                            ) : notifications.map((notif, index) => (
                                <React.Fragment key={notif.id}>
                                    <ListItem sx={{ px: 0 }}>
                                        <ListItemText
                                            primary={notif.message}
                                            secondary={notif.date}
                                            primaryTypographyProps={{ variant: 'body2', fontWeight: notif.read ? 'normal' : 'bold' }}
                                        />
                                    </ListItem>
                                    {index < notifications.length - 1 && <Divider />}
                                </React.Fragment>
                            ))}
                        </List>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ReceiverDashboard;

import React, { useEffect, useState } from 'react';
import { Grid, Typography, Box, Skeleton, Paper, Card, CardContent } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
    People as UsersIcon,
    Restaurant as DonationsIcon,
    VolunteerActivism as VolIcon,
    Public as ImpactIcon,
    TrendingUp as TrendUpIcon,
    TrendingDown as TrendDownIcon
} from '@mui/icons-material';
import { getSystemStats, getAllDonations } from '../services/adminService';
import DonationMgmtTable from '../components/DonationMgmtTable';

const AdminOverview = () => {
    const [stats, setStats] = useState(null);
    const [recentDonations, setRecentDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, donationData] = await Promise.all([
                    getSystemStats(),
                    getAllDonations()
                ]);
                setStats(statsData);
                setRecentDonations(donationData.slice(0, 5));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const statItems = [
        { title: 'Total Users', value: stats?.totalUsers, icon: <UsersIcon />, trend: stats?.userGrowth, color: '#2196f3' },
        { title: 'Donations Processed', value: stats?.totalDonations, icon: <DonationsIcon />, trend: stats?.donationGrowth, color: '#4caf50' },
        { title: 'Active Volunteers', value: stats?.activeVolunteers, icon: <VolIcon />, trend: '+5%', color: '#ff9800' },
        { title: 'Total Food Saved', value: stats?.foodSavedTotal, icon: <ImpactIcon />, trend: '+15%', color: '#f44336' },
    ];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>Platform Overview</Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {statItems.map((item, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <CardContent sx={{ position: 'relative' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(item.color, 0.1), color: item.color, mr: 2 }}>
                                        {item.icon}
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" fontWeight="bold">
                                        {loading ? <Skeleton width={100} /> : item.title}
                                    </Typography>
                                </Box>
                                <Typography variant="h4" fontWeight="bold">
                                    {loading ? <Skeleton width="60%" /> : item.value}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                    {loading ? (
                                        <Skeleton width="40%" />
                                    ) : (
                                        <>
                                            <TrendUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                                            <Typography variant="caption" color="success.main" fontWeight="bold">
                                                {item.trend}
                                            </Typography>
                                            <Typography variant="caption" sx={{ ml: 1 }} color="text.secondary">
                                                Since last month
                                            </Typography>
                                        </>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 'medium' }}>Network Activity Monitor</Typography>
                    {loading ? (
                        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                            {[1, 2, 3].map((i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)}
                        </Box>
                    ) : (
                        <DonationMgmtTable donations={recentDonations} />
                    )}
                </Grid>
                <Grid item xs={12} md={4}>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 'medium' }}>System Health</Typography>
                    <Paper sx={{ p: 3, borderRadius: 4, border: '1px solid #e0e0e0', elevation: 0 }}>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" gutterBottom>Database Status</Typography>
                            <Typography variant="h6" color="success.main" fontWeight="bold">
                                {loading ? <Skeleton width="80%" /> : "Connected (Syncing)"}
                            </Typography>
                        </Box>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" gutterBottom>API Latency</Typography>
                            <Typography variant="h6" color="primary.main" fontWeight="bold">
                                {loading ? <Skeleton width="40%" /> : "42ms"}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>Server Uptime</Typography>
                            <Typography variant="h6" color="text.primary" fontWeight="bold">
                                {loading ? <Skeleton width="60%" /> : "99.98%"}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AdminOverview;

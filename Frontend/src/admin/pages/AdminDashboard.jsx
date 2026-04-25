import React, { useEffect, useState, useCallback } from 'react';
import { Grid, Typography, Box, Skeleton, Stack, Paper, Divider } from '@mui/material';
import {
    Assessment as DonationIcon,
    Restaurant as FoodIcon,
    People as DonorIcon,
    CorporateFare as NGOIcon,
    VolunteerActivism as VolIcon
} from '@mui/icons-material';
import AnalyticsChart from '../components/AnalyticsChart';
import DataTable from '../components/DataTable';
import StatusChip from '../components/StatusChip';
import { getDashboardStats } from '../services/adminService';

const REFRESH_INTERVAL_MS = 30000;

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const data = await getDashboardStats();
            setStats(data);
        } catch (error) {
            console.error('Dashboard data load failed', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [fetchData]);

    const statCards = [
        { title: 'Total Donations', value: stats?.totalDonations ?? 0, icon: <DonationIcon />, color: '#673ab7' },
        { title: 'Food Saved (Kg)', value: stats?.foodSavedKg ?? 0, icon: <FoodIcon />, color: '#4caf50' },
        { title: 'Registered Donors', value: stats?.registeredDonors ?? stats?.totalDonors ?? 0, icon: <DonorIcon />, color: '#2196f3' },
        { title: 'Registered NGOs', value: stats?.registeredNGOs ?? stats?.totalReceivers ?? 0, icon: <NGOIcon />, color: '#ff9800' },
        { title: 'Active Volunteers', value: stats?.activeVolunteers ?? 0, icon: <VolIcon />, color: '#f44336' },
    ];

    const ngoColumns = [
        { id: 'name', label: 'NGO Name', render: (row) => <Typography variant="body2" fontWeight="bold">{row.name}</Typography> },
        { id: 'regId', label: 'Registration ID' },
        { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.status} /> }
    ];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: 'text.primary' }}>
                Platform Overview
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {statCards.map((card, index) => (
                    <Grid item xs={12} sm={6} md={2.4} key={index}>
                        <Paper sx={{ p: 3, borderRadius: 2, textAlign: 'center', borderBottom: `4px solid ${card.color}` }}>
                            <Box sx={{ color: card.color, mb: 1, display: 'flex', justifyContent: 'center' }}>
                                {card.icon && React.cloneElement(card.icon, { fontSize: 'large' })}
                            </Box>
                            <Typography variant="h4" fontWeight="bold">
                                {loading ? <Skeleton width="60%" sx={{ mx: 'auto' }} /> : (card.value != null && card.value !== '' ? card.value : '0')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 'bold', mt: 0.5 }}>
                                {loading ? <Skeleton width="80%" sx={{ mx: 'auto' }} /> : card.title}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} lg={8}>
                    {loading ? (
                        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                    ) : (
                        <AnalyticsChart
                            title="Donation & Food Saving Trends"
                            data={stats?.analytics?.donationsTrend || []}
                            xKey="month"
                            dataKey1="count"
                            dataKey2="saved"
                        />
                    )}
                </Grid>
                <Grid item xs={12} lg={4}>
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>Platform Distribution</Typography>
                        <Divider sx={{ mb: 3 }} />
                        <Stack spacing={3} sx={{ flexGrow: 1, justifyContent: 'center' }}>
                            <Box>
                                <Typography variant="body2" color="text.secondary">Donors Active</Typography>
                                <Typography variant="h5" fontWeight="bold">
                                    {loading ? <Skeleton width={50} /> : stats?.totalDonors
                                        ? Math.round(((stats.activeDonors ?? 0) / stats.totalDonors) * 100)
                                        : 0}%
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary">NGO Utilization</Typography>
                                <Typography variant="h5" fontWeight="bold">
                                    {loading ? <Skeleton width={50} /> : stats?.totalReceivers
                                        ? Math.round(((stats.utilizedReceivers ?? 0) / stats.totalReceivers) * 100)
                                        : 0}%
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary">Volunteer Availability</Typography>
                                <Typography variant="h5" fontWeight="bold">
                                    {loading ? <Skeleton width={50} /> : stats?.totalVolunteers
                                        ? Math.round(((stats.activeVolunteers ?? 0) / stats.totalVolunteers) * 100)
                                        : 0}%
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>Pending NGO Verifications</Typography>
                <DataTable
                    columns={ngoColumns}
                    data={stats?.recentNGOs || []}
                    loading={loading}
                />
            </Box>
        </Box>
    );
};

export default AdminDashboard;

import React, { useEffect, useState } from 'react';
import { Grid, Typography, Box, Skeleton } from '@mui/material';
import {
    VolunteerActivism as DonationIcon,
    Restaurant as FoodIcon,
    CheckCircle as CompletedIcon,
    HourglassEmpty as ActiveIcon
} from '@mui/icons-material';
import StatsCard from '../components/StatsCard';
import DonationTable from '../components/DonationTable';
import { getDonorStats, getActiveDonations } from '../services/donorService';

const DonorDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentDonations, setRecentDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, donationsData] = await Promise.all([
                    getDonorStats(),
                    getActiveDonations()
                ]);
                setStats(statsData);
                setRecentDonations(donationsData.slice(0, 5)); // Show recent 5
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
                {loading ? <Skeleton width={300} /> : "Dashboard Overview"}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {[1, 2, 3, 4].map((i) => (
                    <Grid item xs={12} sm={6} md={3} key={i}>
                        {loading ? (
                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 4 }} />
                        ) : (
                            i === 1 ? (
                                <StatsCard
                                    title="Total Donations"
                                    value={stats?.totalDonations || 0}
                                    icon={<DonationIcon />}
                                    color="primary"
                                />
                            ) : i === 2 ? (
                                <StatsCard
                                    title="Food Saved"
                                    value={stats?.foodSaved || '0 kg'}
                                    icon={<FoodIcon />}
                                    color="success"
                                />
                            ) : i === 3 ? (
                                <StatsCard
                                    title="Active Donations"
                                    value={stats?.activeCount || 0}
                                    icon={<ActiveIcon />}
                                    color="warning"
                                />
                            ) : (
                                <StatsCard
                                    title="Completed"
                                    value={stats?.completedCount || 0}
                                    icon={<CompletedIcon />}
                                    color="info"
                                />
                            )
                        )}
                    </Grid>
                ))}
            </Grid>

            <Typography variant="h5" sx={{ mb: 2, fontWeight: 'medium' }}>
                {loading ? <Skeleton width={200} /> : "Recent Activity"}
            </Typography>
            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={60} sx={{ mb: 1 }} />
                    ))}
                </Box>
            ) : (
                <DonationTable donations={recentDonations} actions={false} />
            )}
        </Box>
    );
};

export default DonorDashboard;

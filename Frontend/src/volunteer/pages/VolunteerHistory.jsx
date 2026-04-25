import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, Skeleton, Divider } from '@mui/material';
import { EmojiEvents, History, CheckCircle } from '@mui/icons-material';
import { getMyTasks, getVolunteerStats } from '../services/volunteerService';
import DonationTable from '../../components/shared/DonationTable';

const VolunteerHistory = () => {
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState({ points: 0, completedTasks: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [tasks, statsData] = await Promise.all([
                    getMyTasks(),
                    getVolunteerStats()
                ]);
                setHistory(tasks.filter(t => t.status === 'delivered'));
                setStats(statsData);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={300} /> : "Performance & History"}
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6}>
                    {loading ? (
                        <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 4 }} />
                    ) : (
                        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'primary.main', color: 'white' }}>
                            <EmojiEvents sx={{ fontSize: 60, mb: 1 }} />
                            <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.points}</Typography>
                            <Typography variant="h6">Reward Points Earned</Typography>
                        </Paper>
                    )}
                </Grid>
                <Grid item xs={12} sm={6}>
                    {loading ? (
                        <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 4 }} />
                    ) : (
                        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 4, border: '2px solid #e0e0e0' }}>
                            <CheckCircle sx={{ fontSize: 60, mb: 1, color: 'success.main' }} />
                            <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.completedTasks}</Typography>
                            <Typography variant="h6">Successful Deliveries</Typography>
                        </Paper>
                    )}
                </Grid>
            </Grid>

            <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={150} /> : "Past Tasks"}
            </Typography>
            <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
                {loading ? (
                    <Box sx={{ p: 2 }}>
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} height={60} sx={{ mb: 1 }} />
                        ))}
                    </Box>
                ) : history.length > 0 ? (
                    <DonationTable donations={history} />
                ) : (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography color="text.secondary">No completed tasks yet. Start delivering to earn rewards!</Typography>
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default VolunteerHistory;

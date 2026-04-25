import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Grid,
    Typography,
    Box,
    Skeleton,
    Paper,
    Stack,
    Button,
    alpha,
    useTheme,
} from '@mui/material';
import {
    Assignment as TasksIcon,
    LocalShipping as ShipIcon,
    CheckCircle as CompletedIcon,
    MilitaryTech as PointsIcon,
    Notifications as NoteIcon,
    ArrowForward as ArrowIcon,
    LocalShippingOutlined as DeliveryIcon,
} from '@mui/icons-material';
import StatsCard from '../components/StatsCard';
import { getVolunteerProfile, getNotifications, getVolunteerStats, getMyTasks } from '../services/volunteerService';
import { useSocket } from '../../context/SocketContext';

const REFRESH_INTERVAL_MS = 30000;

const VolunteerDashboard = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { lastNotification } = useSocket();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState({ points: 0, completedTasks: 0 });
    const [notifications, setNotifications] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [pData, sData, nData, tasksData] = await Promise.all([
                getVolunteerProfile(),
                getVolunteerStats(),
                getNotifications(),
                getMyTasks().catch(() => []),
            ]);
            setProfile(pData);
            setStats(sData);
            setNotifications((nData || []).slice(0, 5));
            setMyTasks(Array.isArray(tasksData) ? tasksData : []);
        } catch (error) {
            console.error('Dashboard error', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Real-time: refetch when a new notification arrives (e.g. new task, status update)
    useEffect(() => {
        if (lastNotification) fetchData();
    }, [lastNotification, fetchData]);

    // Poll for fresh stats and tasks
    useEffect(() => {
        const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [fetchData]);

    const deliveredTasks = myTasks.filter((t) => t.status === 'delivered');
    const recentDeliveries = [...deliveredTasks]
        .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
        .slice(0, 5);
    const activeCount = myTasks.filter((t) => ['accepted', 'picked'].includes(t.status)).length;

    const firstName = profile?.name?.split(' ')[0] || 'Volunteer';
    const isDark = theme.palette.mode === 'dark';

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', pb: 6 }}>
            {/* Hero */}
            <Box
                sx={{
                    mb: 4,
                    py: 4,
                    px: 3,
                    borderRadius: 3,
                    background: isDark
                        ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.08)} 100%)`
                        : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                }}
            >
                {loading ? (
                    <Skeleton width={320} height={48} sx={{ borderRadius: 1 }} />
                ) : (
                    <>
                        <Typography
                            variant="h4"
                            fontWeight="800"
                            sx={{
                                letterSpacing: '-0.02em',
                                color: 'text.primary',
                                mb: 0.5,
                            }}
                        >
                            Hey, {firstName}
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 420 }}>
                            Track your deliveries, earn points, and see your impact at a glance.
                        </Typography>
                    </>
                )}
            </Box>

            {/* Stats row */}
            <Typography variant="subtitle1" fontWeight="700" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Overview
            </Typography>
            <Grid container spacing={2} sx={{ mb: 4 }}>
                {[
                    { key: 1, title: 'Available tasks', value: 'Explore', icon: <TasksIcon />, color: theme.palette.primary.main },
                    { key: 2, title: 'Active runs', value: activeCount, icon: <ShipIcon />, color: '#f57c00' },
                    { key: 3, title: 'Deliveries done', value: stats.completedTasks, icon: <CompletedIcon />, color: '#2e7d32' },
                    { key: 4, title: 'Points earned', value: stats.points, icon: <PointsIcon />, color: theme.palette.secondary.main },
                ].map((item) => (
                    <Grid item xs={12} sm={6} md={3} key={item.key}>
                        {loading ? (
                            <Skeleton variant="rectangular" height={112} sx={{ borderRadius: 2 }} />
                        ) : (
                            <StatsCard
                                title={item.title}
                                value={item.value}
                                icon={item.icon}
                                color={item.color}
                            />
                        )}
                    </Grid>
                ))}
            </Grid>

            {/* Main content */}
            <Grid container spacing={3}>
                {/* Quick action + placeholder chart */}
                <Grid item xs={12} lg={8}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                            <Typography variant="h6" fontWeight="700">
                                Impact
                            </Typography>
                        </Stack>
                        {loading ? (
                            <Box sx={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Skeleton variant="rectangular" width="100%" height={180} sx={{ borderRadius: 2 }} />
                            </Box>
                        ) : (
                            <Stack spacing={2}>
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <Box
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                border: '1px solid',
                                                borderColor: alpha(theme.palette.primary.main, 0.2),
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography variant="h4" fontWeight="800" color="primary.main">
                                                {stats.completedTasks}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                Total deliveries
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Box
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.secondary.main, 0.08),
                                                border: '1px solid',
                                                borderColor: alpha(theme.palette.secondary.main, 0.2),
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography variant="h4" fontWeight="800" color="secondary.main">
                                                {stats.points}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                Points earned
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                                <Typography variant="subtitle2" fontWeight="700" color="text.secondary">
                                    Recent deliveries
                                </Typography>
                                {recentDeliveries.length === 0 ? (
                                    <Box
                                        sx={{
                                            py: 2,
                                            textAlign: 'center',
                                            color: 'text.secondary',
                                            borderRadius: 2,
                                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                                            border: '1px dashed',
                                            borderColor: alpha(theme.palette.primary.main, 0.2),
                                        }}
                                    >
                                        <DeliveryIcon sx={{ fontSize: 32, opacity: 0.5, mb: 0.5 }} />
                                        <Typography variant="body2">No deliveries yet</Typography>
                                        <Typography variant="caption">Complete tasks to see them here</Typography>
                                    </Box>
                                ) : (
                                    <Stack spacing={0.5}>
                                        {recentDeliveries.map((t) => (
                                            <Box
                                                key={t.id}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    py: 1,
                                                    px: 1.5,
                                                    borderRadius: 1,
                                                    bgcolor: alpha(theme.palette.primary.main, 0.04),
                                                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.08) },
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                                    <DeliveryIcon fontSize="small" color="action" />
                                                    <Typography variant="body2" fontWeight={500} noWrap>
                                                        {t.food_type || 'Donation'} · #{t.id}
                                                    </Typography>
                                                </Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    {t.updated_at || t.created_at
                                                        ? new Date(t.updated_at || t.created_at).toLocaleDateString()
                                                        : '—'}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Stack>
                                )}
                            </Stack>
                        )}
                    </Paper>
                </Grid>

                {/* Recent activity */}
                <Grid item xs={12} lg={4}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>
                            Recent activity
                        </Typography>
                        <Stack spacing={0}>
                            {loading ? (
                                [1, 2, 3, 4].map((i) => (
                                    <Box key={i} sx={{ display: 'flex', gap: 2, py: 1.5 }}>
                                        <Skeleton variant="circular" width={36} height={36} />
                                        <Box sx={{ flexGrow: 1 }}>
                                            <Skeleton width="85%" />
                                            <Skeleton width="50%" height={16} sx={{ mt: 0.5 }} />
                                        </Box>
                                    </Box>
                                ))
                            ) : notifications.length === 0 ? (
                                <Box
                                    sx={{
                                        py: 4,
                                        textAlign: 'center',
                                        color: 'text.secondary',
                                    }}
                                >
                                    <NoteIcon sx={{ fontSize: 40, opacity: 0.5, mb: 1 }} />
                                    <Typography variant="body2">No activity yet</Typography>
                                    <Typography variant="caption">Pick up a task to see updates here</Typography>
                                </Box>
                            ) : (
                                notifications.map((note) => (
                                    <Box
                                        key={note.id}
                                        sx={{
                                            display: 'flex',
                                            gap: 2,
                                            alignItems: 'flex-start',
                                            py: 1.5,
                                            borderBottom: '1px solid',
                                            borderColor: 'divider',
                                            '&:last-of-type': { borderBottom: 0 },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 36,
                                                height: 36,
                                                borderRadius: 2,
                                                bgcolor: note.type === 'points'
                                                    ? alpha(theme.palette.secondary.main, 0.12)
                                                    : alpha(theme.palette.primary.main, 0.12),
                                                color: note.type === 'points'
                                                    ? theme.palette.secondary.main
                                                    : theme.palette.primary.main,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}
                                        >
                                            <NoteIcon fontSize="small" />
                                        </Box>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography variant="body2" fontWeight={500} sx={{ lineHeight: 1.4 }}>
                                                {note.message}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.25, display: 'block' }}>
                                                {note.date}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))
                            )}
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default VolunteerDashboard;

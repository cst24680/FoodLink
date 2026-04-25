import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Skeleton,
    Alert,
    Snackbar,
    Button,
    Chip,
    IconButton,
    alpha,
    useTheme
} from '@mui/material';
import {
    LocationOn,
    AccessTime,
    Restaurant as FoodIcon,
    Refresh as RefreshIcon,
    ArrowForward,
    MyLocation,
    Cancel as CancelIcon
} from '@mui/icons-material';
import { getAvailableTasks, acceptTask, updateTaskStatus, cancelAssignment } from '../services/volunteerService';
import { useNavigate } from 'react-router-dom';

const AvailableTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState({ lat: null, lng: null });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const navigate = useNavigate();
    const theme = useTheme();

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const data = await getAvailableTasks(location.lat != null ? { lat: location.lat, lng: location.lng } : {});
            setTasks(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setTasks([]);
            setSnackbar({ open: true, message: err?.message || 'Failed to load tasks', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            },
            () => {},
            { enableHighAccuracy: true }
        );
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        if (location.lat != null && location.lng != null) fetchTasks();
    }, [location.lat, location.lng]);

    const handleAccept = async (id) => {
        try {
            await acceptTask(id);
            setSnackbar({ open: true, message: 'Task accepted! Moving to Active Task...', severity: 'success' });
            setTimeout(() => navigate('/volunteer/active-task'), 1500);
        } catch (error) {
            setSnackbar({ open: true, message: error.message || 'Failed to accept task.', severity: 'error' });
        }
    };

    const handleReadyToPickup = async (id) => {
        try {
            await updateTaskStatus(id, 'accepted');
            setSnackbar({ open: true, message: "You're ready! Moving to Active Task...", severity: 'success' });
            setTimeout(() => navigate('/volunteer/active-task'), 1500);
        } catch (error) {
            setSnackbar({ open: true, message: error?.message || 'Failed to confirm.', severity: 'error' });
        }
    };

    const handleCancelAssignment = async (id) => {
        try {
            await cancelAssignment(id);
            setSnackbar({ open: true, message: 'Pickup cancelled. Task is available for admin to reassign.', severity: 'success' });
            fetchTasks();
        } catch (error) {
            setSnackbar({ open: true, message: error?.message || 'Failed to cancel.', severity: 'error' });
        }
    };

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 900,
                ml: 0,
                mr: 'auto',
                minHeight: '60vh'
            }}
        >
            {/* Header block */}
            <Box
                sx={{
                    mb: 4,
                    pb: 3,
                    borderBottom: `2px solid ${alpha(theme.palette.primary.main, 0.12)}`
                }}
            >
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 1 }}>
                    {loading ? (
                        <Skeleton width={220} height={44} />
                    ) : (
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 800,
                                letterSpacing: '-0.02em',
                                color: 'text.primary'
                            }}
                        >
                            Available Tasks
                        </Typography>
                    )}
                    <IconButton
                        onClick={fetchTasks}
                        disabled={loading}
                        size="small"
                        sx={{
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.15) }
                        }}
                        aria-label="Refresh tasks"
                    >
                        <RefreshIcon fontSize="small" />
                    </IconButton>
                </Box>
                {loading ? (
                    <Skeleton width={380} height={24} />
                ) : (
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        Discover food pickup and delivery tasks near you.
                    </Typography>
                )}
                {/* <Button
                    variant="outlined"
                    size="small"
                    startIcon={<MyLocation />}
                    onClick={handleUseMyLocation}
                    sx={{
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontWeight: 600
                    }}
                >
                    Use my location (sort by distance)
                </Button> */}
            </Box>

            {/* Content */}
            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {[1, 2, 3].map((i) => (
                        <Box
                            key={i}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 2,
                                borderRadius: 1.5,
                                bgcolor: 'action.hover',
                                border: '1px solid',
                                borderColor: 'divider'
                            }}
                        >
                            <Skeleton variant="rounded" width={56} height={56} sx={{ borderRadius: 1 }} />
                            <Box sx={{ flex: 1 }}>
                                <Skeleton width="40%" height={28} />
                                <Skeleton width="70%" height={20} sx={{ mt: 0.5 }} />
                            </Box>
                            <Skeleton variant="rounded" width={140} height={40} sx={{ borderRadius: 1 }} />
                        </Box>
                    ))}
                </Box>
            ) : tasks.length === 0 ? (
                <Box
                    sx={{
                        textAlign: 'center',
                        py: 8,
                        px: 2,
                        borderRadius: 1.5,
                        bgcolor: alpha(theme.palette.info.main, 0.06),
                        border: '1px dashed',
                        borderColor: alpha(theme.palette.info.main, 0.3)
                    }}
                >
                    <FoodIcon sx={{ fontSize: 64, color: 'info.main', opacity: 0.7, mb: 2 }} />
                    <Typography variant="h6" color="text.primary" gutterBottom fontWeight={600}>
                        No tasks right now
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 360, mx: 'auto' }}>
                        No tasks are currently available. Check back soon or see if you have an active delivery.
                    </Typography>
                    <Button
                        variant="contained"
                        color="secondary"
                        endIcon={<ArrowForward />}
                        onClick={() => navigate('/volunteer/active-task')}
                        sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                    >
                        Go to Active Task
                    </Button>
                </Box>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {tasks.map((task) => (
                        <Box
                            key={task.id}
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: 2,
                                p: 2.5,
                                borderRadius: 1.5,
                                bgcolor: 'background.paper',
                                border: '1px solid',
                                borderColor: task.assigned_to_me
                                    ? alpha(theme.palette.secondary.main, 0.4)
                                    : 'divider',
                                boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`,
                                transition: 'box-shadow 0.2s, border-color 0.2s',
                                '&:hover': {
                                    boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`,
                                    borderColor: task.assigned_to_me
                                        ? theme.palette.secondary.main
                                        : alpha(theme.palette.primary.main, 0.3)
                                }
                            }}
                        >
                            {/* Left: icon block */}
                            <Box
                                sx={{
                                    width: { xs: '100%', sm: 56 },
                                    minWidth: { sm: 56 },
                                    height: { xs: 4, sm: 56 },
                                    borderRadius: 1,
                                    bgcolor: task.assigned_to_me
                                        ? alpha(theme.palette.secondary.main, 0.2)
                                        : alpha(theme.palette.primary.main, 0.15),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <FoodIcon
                                    sx={{
                                        display: { xs: 'none', sm: 'block' },
                                        fontSize: 28,
                                        color: task.assigned_to_me ? 'secondary.main' : 'primary.main',
                                        opacity: 0.9
                                    }}
                                />
                            </Box>

                            {/* Center: details */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <Chip
                                        label={task.food_type}
                                        size="small"
                                        sx={{
                                            fontWeight: 600,
                                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                                            color: 'primary.dark'
                                        }}
                                    />
                                    {task.assigned_to_me && (
                                        <Chip
                                            label="Assigned to you"
                                            size="small"
                                            color="secondary"
                                            sx={{ fontWeight: 600 }}
                                        />
                                    )}
                                    <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                                        #{task.id}
                                    </Typography>
                                </Box>
                                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
                                    {task.quantity} of {task.food_type}
                                </Typography>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.5,
                                        color: 'text.secondary',
                                        mb: 0.25
                                    }}
                                >
                                    <LocationOn sx={{ fontSize: 18 }} />
                                    <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>
                                        {task.pickup_location}
                                    </Typography>
                                </Box>
                                {task.distance_km != null && (
                                    <Typography variant="body2" color="primary" fontWeight={600} sx={{ mb: 0.25 }}>
                                        ~{task.distance_km.toFixed(1)} km away
                                    </Typography>
                                )}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'error.main' }}>
                                    <AccessTime sx={{ fontSize: 18 }} />
                                    <Typography variant="body2">
                                        Expires {new Date(task.expiry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Right: CTA */}
                            <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' }, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                {task.assigned_to_me ? (
                                    <>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            color="secondary"
                                            endIcon={<ArrowForward />}
                                            onClick={() => handleReadyToPickup(task.id)}
                                            sx={{
                                                borderRadius: 1,
                                                py: 1.25,
                                                textTransform: 'none',
                                                fontWeight: 700
                                            }}
                                        >
                                            Ready to Pickup
                                        </Button>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            color="error"
                                            startIcon={<CancelIcon />}
                                            onClick={() => handleCancelAssignment(task.id)}
                                            sx={{
                                                borderRadius: 1,
                                                py: 1,
                                                textTransform: 'none',
                                                fontWeight: 600
                                            }}
                                        >
                                            Cancel Pickup
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        endIcon={<ArrowForward />}
                                        onClick={() => handleAccept(task.id)}
                                        sx={{
                                            borderRadius: 1,
                                            py: 1.25,
                                            textTransform: 'none',
                                            fontWeight: 700
                                        }}
                                    >
                                        Accept Pickup
                                    </Button>
                                )}
                            </Box>
                        </Box>
                    ))}
                </Box>
            )}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AvailableTasks;

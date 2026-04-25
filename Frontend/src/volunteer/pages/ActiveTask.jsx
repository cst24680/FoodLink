import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Stack,
    Button,
    Skeleton,
    Divider,
    Grid,
    Alert
} from '@mui/material';
import {
    LocationOn as LocationIcon,
    Phone as PhoneIcon,
    Restaurant as FoodIcon,
    ArrowForward as ArrowIcon,
    CheckCircle as DoneIcon
} from '@mui/icons-material';
import TaskStepper from '../components/TaskStepper';
import { getActiveTask, updateTaskStatus } from '../services/volunteerService';

const ActiveTask = () => {
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchActiveTask();
    }, []);

    const fetchActiveTask = async () => {
        setError(null);
        setLoading(true);
        try {
            const data = await getActiveTask();
            setTask(data);
        } catch (err) {
            console.error(err);
            setError(err?.message || 'Failed to load active task');
            setTask(null);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        setUpdating(true);
        try {
            await updateTaskStatus(task.id, newStatus);
            if (newStatus === 'delivered') {
                setTask(prev => ({ ...prev, status: 'delivered', step: 2 }));
            } else {
                await fetchActiveTask();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 900,
                ml: 0,
                mr: 'auto'
            }}
        >
            <Typography variant="h4" sx={{ mb: 1.5, fontWeight: 700 }}>
                {loading ? <Skeleton width={180} height={36} /> : 'Active Delivery'}
            </Typography>

            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 2, borderRadius: 1 }}
                    onClose={() => setError(null)}
                    action={
                        <Button size="small" color="inherit" onClick={fetchActiveTask}>
                            Try again
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            {loading ? (
                <Box>
                    <Paper sx={{ p: 2.5, borderRadius: 1.5, mb: 2 }}>
                        <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} />
                        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Skeleton width={180} height={24} />
                            <Skeleton width={120} height={20} sx={{ mt: 0.5 }} />
                        </Box>
                    </Paper>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 1 }} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 1 }} />
                        </Grid>
                        <Grid item xs={12}>
                            <Skeleton variant="rectangular" height={48} sx={{ borderRadius: 1 }} />
                        </Grid>
                    </Grid>
                </Box>
            ) : !task || task.status === 'delivered' ? (
                <Box
                    sx={{
                        textAlign: 'center',
                        py: 5,
                        px: 2
                    }}
                >
                    {task?.status === 'delivered' ? (
                        <>
                            <DoneIcon sx={{ fontSize: 56, color: 'success.main', mb: 1.5 }} />
                            <Typography variant="h6" color="text.primary" gutterBottom fontWeight={600}>
                                Delivery Completed!
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Thank you for your contribution! You've earned 10 points.
                            </Typography>
                        </>
                    ) : (
                        <>
                            <Typography variant="h6" color="text.secondary" gutterBottom fontWeight={600}>
                                No Active Task
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                You don't have any ongoing deliveries. Accept a task to get started!
                            </Typography>
                        </>
                    )}
                    <Button
                        variant="contained"
                        color="secondary"
                        href="/volunteer/available-tasks"
                        sx={{ borderRadius: 1, textTransform: 'none', fontWeight: 600 }}
                    >
                        Browse Available Tasks
                    </Button>
                </Box>
            ) : (
                <Box>
                    <Paper sx={{ p: 2.5, borderRadius: 1.5, mb: 2 }}>
                        <TaskStepper activeStep={task.step} />
                        <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                            <Typography variant="subtitle1" fontWeight={700}>
                                {task.step === 0 ? 'Go to Pickup Point' : task.step === 1 ? 'Head to NGO Drop Point' : 'Delivery Finished!'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Task ID: {task.id} • {task.foodType} ({task.foodQuantity})
                            </Typography>
                        </Box>
                    </Paper>

                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <Paper
                                sx={{
                                    p: 2,
                                    borderRadius: 1.5,
                                    height: '100%',
                                    borderLeft: '4px solid',
                                    borderColor: 'primary.main'
                                }}
                            >
                                <Typography variant="caption" color="primary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                                    Pickup From (Donor)
                                </Typography>
                                <Divider sx={{ my: 1 }} />
                                <Stack spacing={1.5}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <FoodIcon fontSize="small" color="action" />
                                        <Typography variant="subtitle1" fontWeight={600}>{task.donor}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                                        <LocationIcon fontSize="small" color="action" sx={{ mt: 0.25 }} />
                                        <Typography variant="body2" color="text.secondary">{task.pickupAddress}</Typography>
                                    </Box>
                                    {task.donorPhone ? (
                                        <Button
                                            component="a"
                                            href={`tel:${task.donorPhone.replace(/\s/g, '')}`}
                                            variant="outlined"
                                            size="small"
                                            startIcon={<PhoneIcon />}
                                            sx={{ alignSelf: 'flex-start', borderRadius: 1 }}
                                        >
                                            {task.donorPhone}
                                        </Button>
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">No contact number</Typography>
                                    )}
                                </Stack>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <Paper
                                sx={{
                                    p: 2,
                                    borderRadius: 1.5,
                                    height: '100%',
                                    borderLeft: '4px solid',
                                    borderColor: 'secondary.main'
                                }}
                            >
                                <Typography variant="caption" color="secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>
                                    Drop To (NGO)
                                </Typography>
                                <Divider sx={{ my: 1 }} />
                                <Stack spacing={1.5}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <ArrowIcon fontSize="small" color="action" />
                                        <Typography variant="subtitle1" fontWeight={600}>{task.receiver}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                                        <LocationIcon fontSize="small" color="action" sx={{ mt: 0.25 }} />
                                        <Typography variant="body2" color="text.secondary">{task.dropAddress}</Typography>
                                    </Box>
                                    {task.receiverPhone ? (
                                        <Button
                                            component="a"
                                            href={`tel:${task.receiverPhone.replace(/\s/g, '')}`}
                                            variant="outlined"
                                            size="small"
                                            startIcon={<PhoneIcon />}
                                            sx={{ alignSelf: 'flex-start', borderRadius: 1 }}
                                        >
                                            {task.receiverPhone}
                                        </Button>
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">No contact number</Typography>
                                    )}
                                </Stack>
                            </Paper>
                        </Grid>

                        <Grid item xs={12}>
                            <Box sx={{ mt: 1.5 }}>
                                {task.step === 0 && (
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="large"
                                        fullWidth
                                        sx={{ py: 1.5, borderRadius: 1, textTransform: 'none', fontWeight: 700 }}
                                        onClick={() => handleUpdateStatus('picked')}
                                        disabled={updating}
                                    >
                                        {updating ? 'Updating...' : 'Mark Pickup Completed'}
                                    </Button>
                                )}
                                {task.step === 1 && (
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        size="large"
                                        fullWidth
                                        sx={{ py: 1.5, borderRadius: 1, textTransform: 'none', fontWeight: 700 }}
                                        onClick={() => handleUpdateStatus('delivered')}
                                        disabled={updating}
                                    >
                                        {updating ? 'Updating...' : 'Mark Delivery Completed'}
                                    </Button>
                                )}
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            )}
        </Box>
    );
};

export default ActiveTask;

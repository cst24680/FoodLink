import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, Button, Stepper, Step, StepLabel, Skeleton, Divider, Chip, Snackbar, Alert } from '@mui/material';
import { LocationOn, Person, Fastfood, CheckCircle } from '@mui/icons-material';
import { getMyTasks, updateTaskStatus } from '../services/volunteerService';

const TaskTracking = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchMyTasks = async () => {
        setLoading(true);
        try {
            const data = await getMyTasks();
            // Filter only active tasks (accepted/picked)
            setTasks(data.filter(t => ['accepted', 'picked'].includes(t.status)));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyTasks();
    }, []);

    const handleUpdateStatus = async (id, status) => {
        try {
            await updateTaskStatus(id, status);
            setSnackbar({ open: true, message: `Status updated to ${status}!`, severity: 'success' });
            fetchMyTasks();
        } catch (error) {
            setSnackbar({ open: true, message: 'Failed to update status.', severity: 'error' });
        }
    };

    const getStatusStep = (status) => {
        switch (status) {
            case 'accepted': return 0;
            case 'picked': return 1;
            case 'delivered': return 2;
            default: return 0;
        }
    };

    const steps = ['Assigned', 'Picked Up', 'Delivered'];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={350} /> : "Active Delivery Tasks"}
            </Typography>

            <Grid container spacing={3}>
                {loading ? (
                    [1, 2].map((i) => (
                        <Grid item xs={12} key={i}>
                            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3 }} />
                        </Grid>
                    ))
                ) : tasks.length > 0 ? tasks.map((task) => (
                    <Grid item xs={12} key={task.id}>
                        <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={8}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Fastfood color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                            {task.food_type} ({task.quantity})
                                        </Typography>
                                        <Chip
                                            label={task.status.toUpperCase()}
                                            color={task.status === 'picked' ? 'secondary' : 'primary'}
                                            size="small"
                                            sx={{ ml: 2 }}
                                        />
                                    </Box>

                                    <Stepper activeStep={getStatusStep(task.status)} sx={{ mb: 4, mt: 2 }}>
                                        {steps.map((label) => (
                                            <Step key={label}>
                                                <StepLabel>{label}</StepLabel>
                                            </Step>
                                        ))}
                                    </Stepper>

                                    <Box sx={{ display: 'flex', gap: 4 }}>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">Pickup Location</Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                                <LocationOn fontSize="small" sx={{ mr: 0.5, color: 'primary.main' }} />
                                                <Typography variant="body2">{task.pickup_location}</Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', gap: 2 }}>
                                    {task.status === 'accepted' && (
                                        <Button
                                            variant="contained"
                                            color="secondary"
                                            fullWidth
                                            size="large"
                                            onClick={() => handleUpdateStatus(task.id, 'picked')}
                                        >
                                            Confirm Pickup
                                        </Button>
                                    )}
                                    {task.status === 'picked' && (
                                        <Button
                                            variant="contained"
                                            color="success"
                                            fullWidth
                                            size="large"
                                            startIcon={<CheckCircle />}
                                            onClick={() => handleUpdateStatus(task.id, 'delivered')}
                                        >
                                            Mark Delivered
                                        </Button>
                                    )}
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                )) : (
                    <Box sx={{ width: '100%', textAlign: 'center', mt: 10 }}>
                        <Typography variant="h6" color="text.secondary">You have no active tasks. Browse available tasks to start!</Typography>
                    </Box>
                )}
            </Grid>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default TaskTracking;

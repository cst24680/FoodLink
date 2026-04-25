import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Button,
    Stack,
    Skeleton,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
} from '@mui/material';
import {
    Verified as VerifyIcon,
    Cancel as RejectIcon,
    Person as VolunteerIcon,
    LocalPhone as PhoneIcon,
    Email as EmailIcon,
    CalendarMonth as DateIcon,
} from '@mui/icons-material';
import { getPendingVolunteers, approveVolunteer, rejectVolunteer } from '../services/adminService';

const VolunteerApproval = () => {
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVol, setSelectedVol] = useState(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchVolunteers();
    }, []);

    const fetchVolunteers = async () => {
        setLoading(true);
        try {
            const data = await getPendingVolunteers();
            setVolunteers(data);
        } catch (error) {
            showSnackbar("Failed to load requests", "error");
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity = "success") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleAction = async (id, action) => {
        setActionLoading(id);
        try {
            if (action === 'approve') {
                await approveVolunteer(id);
                showSnackbar("Volunteer approved! They can now log in and accept delivery tasks.");
            } else {
                await rejectVolunteer(id);
                showSnackbar("Volunteer application rejected", "info");
            }
            setVolunteers(volunteers.filter(v => v.id !== id));
            setViewDialogOpen(false);
        } catch (error) {
            showSnackbar("Action failed", "error");
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>Volunteer Approvals</Typography>

            <Grid container spacing={3}>
                {loading ? (
                    [1, 2, 3, 4].map((i) => (
                        <Grid item xs={12} md={6} key={i}>
                            <Card sx={{ borderRadius: 3, p: 3 }}>
                                <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                                    <Skeleton variant="rectangular" width={48} height={48} sx={{ borderRadius: 2 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Skeleton width="60%" />
                                        <Skeleton width="40%" />
                                    </Box>
                                </Stack>
                                <Skeleton height={20} sx={{ mb: 1 }} />
                                <Skeleton height={20} sx={{ mb: 2 }} />
                                <Stack direction="row" spacing={2}>
                                    <Skeleton variant="rectangular" height={36} width="100%" />
                                    <Skeleton variant="rectangular" height={36} width="100%" />
                                </Stack>
                            </Card>
                        </Grid>
                    ))
                ) : volunteers.length > 0 ? volunteers.map((vol) => (
                    <Grid item xs={12} md={6} key={vol.id}>
                        <Card sx={{ borderRadius: 3, border: '1px solid #e0e0e0', boxShadow: 'none' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                                    <Box sx={{ bgcolor: '#e3f2fd', color: '#1565c0', p: 1.5, borderRadius: 2 }}>
                                        <VolunteerIcon />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">{vol.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">Approval Required</Typography>
                                    </Box>
                                </Stack>

                                <Stack spacing={1} sx={{ mb: 3 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">{vol.email}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">{vol.phone || 'No phone provided'}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <DateIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">
                                            Registered: {vol.created_at
                                                ? new Date(vol.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                                                : 'N/A'}
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Stack direction="row" spacing={2}>
                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        disabled={actionLoading !== null}
                                        onClick={() => { setSelectedVol(vol); setViewDialogOpen(true); }}
                                    >
                                        View Details
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        fullWidth
                                        startIcon={<VerifyIcon />}
                                        disabled={actionLoading === vol.id}
                                        onClick={() => handleAction(vol.id, 'approve')}
                                    >
                                        {actionLoading === vol.id ? 'Approving…' : 'Approve'}
                                    </Button>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                )) : (
                    <Grid item xs={12}>
                        <Box sx={{ textAlign: 'center', py: 10 }}>
                            <VerifyIcon sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">No pending volunteer approvals.</Typography>
                        </Box>
                    </Grid>
                )}
            </Grid>

            <Dialog
                open={viewDialogOpen}
                onClose={() => setViewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                {selectedVol && (
                    <>
                        <DialogTitle sx={{ fontWeight: 'bold' }}>Volunteer Details</DialogTitle>
                        <DialogContent dividers>
                            <List>
                                <ListItem>
                                    <ListItemIcon><VolunteerIcon /></ListItemIcon>
                                    <ListItemText primary="Name" secondary={selectedVol.name} />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><EmailIcon /></ListItemIcon>
                                    <ListItemText primary="Email" secondary={selectedVol.email} />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><PhoneIcon /></ListItemIcon>
                                    <ListItemText primary="Phone" secondary={selectedVol.phone || 'Not provided'} />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><DateIcon /></ListItemIcon>
                                    <ListItemText
                                        primary="Registered On"
                                        secondary={selectedVol.created_at
                                            ? new Date(selectedVol.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
                                            : 'N/A'}
                                    />
                                </ListItem>
                            </List>
                            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                <Button
                                    variant="contained"
                                    color="error"
                                    fullWidth
                                    disabled={actionLoading === selectedVol.id}
                                    startIcon={<RejectIcon />}
                                    onClick={() => handleAction(selectedVol.id, 'reject')}
                                >
                                    Reject
                                </Button>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    disabled={actionLoading === selectedVol.id}
                                    startIcon={<VerifyIcon />}
                                    onClick={() => handleAction(selectedVol.id, 'approve')}
                                >
                                    {actionLoading === selectedVol.id ? 'Approving…' : 'Approve Volunteer'}
                                </Button>
                            </Box>
                        </DialogContent>
                    </>
                )}
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default VolunteerApproval;

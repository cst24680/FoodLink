import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Button,
    Snackbar,
    Alert,
    Skeleton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DonationTable from '../components/DonationTable';
import StatusChip from '../components/StatusChip';
import { getActiveDonations, cancelDonation } from '../services/donorService';

const ActiveDonations = () => {
    const navigate = useNavigate();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [viewDonation, setViewDonation] = useState(null);
    const [cancelLoadingId, setCancelLoadingId] = useState(null);

    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        try {
            const data = await getActiveDonations();
            setDonations(data);
        } catch (error) {
            console.error('Error fetching active donations', error);
            setSnackbar({ open: true, message: error?.message || 'Failed to load donations', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this donation?')) return;
        setCancelLoadingId(id);
        try {
            await cancelDonation(id);
            setDonations((prev) => prev.filter((d) => d.id !== id));
            setViewDonation((prev) => (prev?.id === id ? null : prev));
            setSnackbar({ open: true, message: 'Donation cancelled successfully', severity: 'success' });
        } catch (error) {
            setSnackbar({ open: true, message: error?.message || 'Failed to cancel donation', severity: 'error' });
        } finally {
            setCancelLoadingId(null);
        }
    };

    const handleEdit = (donation) => {
        navigate(`/donor/post-food?edit=${donation.id}`);
    };

    const handleView = (donation) => {
        setViewDonation(donation);
    };

    const handleCloseView = () => {
        setViewDonation(null);
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Active Donations</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/donor/post-food')}
                >
                    Post New Donation
                </Button>
            </Box>

            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={60} sx={{ mb: 1 }} />
                    ))}
                </Box>
            ) : (
                <DonationTable
                    donations={donations}
                    actions
                    onView={handleView}
                    onEdit={handleEdit}
                    onCancel={handleCancel}
                />
            )}

            {/* View details dialog */}
            <Dialog open={!!viewDonation} onClose={handleCloseView} maxWidth="sm" fullWidth>
                <DialogTitle>Donation details</DialogTitle>
                <DialogContent>
                    {viewDonation && (
                        <Stack spacing={2} sx={{ pt: 0.5 }}>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Food</Typography>
                                <Typography variant="body1" fontWeight={500}>{viewDonation.food_type || '—'}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Quantity</Typography>
                                <Typography variant="body1" fontWeight={500}>{viewDonation.quantity || '—'}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Status</Typography>
                                <Box sx={{ mt: 0.5 }}><StatusChip status={viewDonation.status} /></Box>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Expiry</Typography>
                                <Typography variant="body1">
                                    {viewDonation.expiry_time ? new Date(viewDonation.expiry_time).toLocaleString() : '—'}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Pickup location</Typography>
                                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{viewDonation.pickup_location || '—'}</Typography>
                            </Box>
                            {viewDonation.delivery_location && (
                                <Box>
                                    <Typography variant="caption" color="text.secondary">Delivery location</Typography>
                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{viewDonation.delivery_location}</Typography>
                                </Box>
                            )}
                            <Box>
                                <Typography variant="caption" color="text.secondary">Posted</Typography>
                                <Typography variant="body2">{viewDonation.created_at ? new Date(viewDonation.created_at).toLocaleString() : '—'}</Typography>
                            </Box>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    {viewDonation && ['posted', 'accepted', 'picked'].includes(viewDonation.status) && (
                        <>
                            {viewDonation.status === 'posted' && (
                                <Button variant="outlined" onClick={() => { handleCloseView(); handleEdit(viewDonation); }}>
                                    Edit
                                </Button>
                            )}
                            <Button
                                color="error"
                                variant="outlined"
                                onClick={() => handleCancel(viewDonation.id)}
                                disabled={cancelLoadingId === viewDonation.id}
                            >
                                {cancelLoadingId === viewDonation.id ? 'Cancelling…' : 'Cancel donation'}
                            </Button>
                        </>
                    )}
                    <Button variant="contained" onClick={handleCloseView}>Close</Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ActiveDonations;

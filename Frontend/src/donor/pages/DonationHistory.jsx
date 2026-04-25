import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Skeleton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Stack,
} from '@mui/material';
import DonationTable from '../components/DonationTable';
import StatusChip from '../components/StatusChip';
import { getDonationHistory } from '../services/donorService';

const DonationHistory = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewDonation, setViewDonation] = useState(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await getDonationHistory();
                setDonations(data);
            } catch (error) {
                console.error('Error fetching history', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const handleView = (row) => {
        setViewDonation(row);
    };

    const handleCloseView = () => {
        setViewDonation(null);
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Donation History</Typography>

            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} height={60} sx={{ mb: 1 }} />
                    ))}
                </Box>
            ) : (
                <DonationTable
                    donations={donations}
                    actions={true}
                    onView={handleView}
                />
            )}

            <Dialog open={!!viewDonation} onClose={handleCloseView} maxWidth="sm" fullWidth>
                <DialogTitle>Donation details</DialogTitle>
                <DialogContent>
                    {viewDonation && (
                        <Stack spacing={2} sx={{ pt: 0.5 }}>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Food</Typography>
                                <Typography variant="body1" fontWeight={500}>{viewDonation.food_type || viewDonation.foodName || '—'}</Typography>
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
                                    {viewDonation.expiry_time ? new Date(viewDonation.expiry_time).toLocaleString() : (viewDonation.expiryTime ? new Date(viewDonation.expiryTime).toLocaleString() : '—')}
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
                    <Button variant="contained" onClick={handleCloseView}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default DonationHistory;

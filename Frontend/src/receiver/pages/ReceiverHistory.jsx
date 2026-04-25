import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Skeleton } from '@mui/material';
import DonationTable from '../../components/shared/DonationTable';
import { getReceiverHistory } from '../services/receiverService';

const ReceiverHistory = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await getReceiverHistory();
                setDonations(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>My Donation History</Typography>
            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)}
                </Box>
            ) : (
                <Paper sx={{ p: 4, borderRadius: 2 }}>
                    {donations.length > 0 ? (
                        <DonationTable donations={donations} />
                    ) : (
                        <Typography>No history found.</Typography>
                    )}
                </Paper>
            )}
        </Box>
    );
};

export default ReceiverHistory;

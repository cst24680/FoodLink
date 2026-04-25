import React, { useEffect, useState } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import DonationTable from '../components/DonationTable';
import { getAcceptedDonations } from '../services/receiverService';

const AcceptedDonations = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAccepted = async () => {
            try {
                const data = await getAcceptedDonations();
                setDonations(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchAccepted();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Accepted Donations Track</Typography>

            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)}
                </Box>
            ) : (
                <DonationTable donations={donations} />
            )}
        </Box>
    );
};

export default AcceptedDonations;

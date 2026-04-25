import React, { useEffect, useState } from 'react';
import { Box, Typography, Skeleton, Paper, TextField, InputAdornment } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import DonationTable from '../components/DonationTable';
import { getDonationHistory } from '../services/receiverService';

const DonationHistory = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await getDonationHistory();
                setDonations(data);
            } catch (error) {
                console.error("Error fetching history", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const filteredDonations = donations.filter(d => {
        const searchLower = search.toLowerCase();
        const foodMatch = (d.foodName || d.food_type)?.toLowerCase().includes(searchLower);
        const donorMatch = d.donor?.toLowerCase().includes(searchLower);
        return foodMatch || donorMatch;
    });

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Donation History</Typography>

            <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search by food or donor..."
                    variant="outlined"
                    size="small"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />
            </Paper>

            {loading ? (
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 3 }}>
                    {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)}
                </Box>
            ) : (
                <DonationTable donations={filteredDonations} />
            )}
        </Box>
    );
};

export default DonationHistory;

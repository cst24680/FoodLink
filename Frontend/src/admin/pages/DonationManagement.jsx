import React, { useEffect, useState } from 'react';
import { Box, Typography, Skeleton, Paper, TextField, InputAdornment } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import DonationMgmtTable from '../components/DonationMgmtTable';
import { getAllDonations } from '../services/adminService';

const DonationManagement = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchDonations = async () => {
            try {
                const data = await getAllDonations();
                setDonations(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchDonations();
    }, []);

    const filteredDonations = donations.filter(d =>
        d.foodName.toLowerCase().includes(search.toLowerCase()) ||
        d.donor.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Global Donation Monitor</Typography>

            <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search by food item or donor restaurant..."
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
                <DonationMgmtTable donations={filteredDonations} />
            )}
        </Box>
    );
};

export default DonationManagement;

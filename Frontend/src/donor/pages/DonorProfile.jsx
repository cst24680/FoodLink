import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, Avatar, Button, Divider, Skeleton } from '@mui/material';
import { Edit as EditIcon, Business as BusinessIcon, Phone as PhoneIcon, Email as EmailIcon, Home as HomeIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getDonorProfile } from '../services/donorService';

const DonorProfile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getDonorProfile();
                setProfile(data);
            } catch (error) {
                console.error("Error fetching profile", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {loading ? <Skeleton width={200} /> : "My Profile"}
                </Typography>
                {!loading && (
                    <Button
                        variant="outlined"
                        startIcon={<EditIcon />}
                        onClick={() => navigate('/donor/edit-profile')}
                    >
                        Edit Profile
                    </Button>
                )}
            </Box>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
                        {loading ? (
                            <Skeleton variant="circular" width={150} height={150} sx={{ mx: 'auto', mb: 2 }} />
                        ) : (
                            <Avatar
                                src={profile?.profileImage}
                                sx={{ width: 150, height: 150, mx: 'auto', mb: 2 }}
                            />
                        )}
                        <Typography variant="h6">
                            {loading ? <Skeleton width="60%" sx={{ mx: 'auto' }} /> : profile?.name}
                        </Typography>
                        <Typography color="text.secondary">
                            {loading ? <Skeleton width="40%" sx={{ mx: 'auto' }} /> : profile?.organizationType}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={9}>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" color="text.secondary">Contact Information</Typography>
                            <Divider sx={{ my: 1 }} />
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <EmailIcon color="action" sx={{ mr: 1 }} />
                                        <Typography>
                                            {loading ? <Skeleton width={180} /> : profile?.email}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <PhoneIcon color="action" sx={{ mr: 1 }} />
                                        <Typography>
                                            {loading ? <Skeleton width={120} /> : profile?.phone}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>

                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                            <Divider sx={{ my: 1 }} />
                            <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                                <HomeIcon color="action" sx={{ mr: 1, mt: 0.5 }} />
                                <Typography>
                                    {loading ? <Skeleton width="80%" /> : profile?.address}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    );
};

export default DonorProfile;

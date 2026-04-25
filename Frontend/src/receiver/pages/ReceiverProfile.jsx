import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, Avatar, Button, Divider, Skeleton, Chip } from '@mui/material';
import { Edit as EditIcon, Business as BusinessIcon, Phone as PhoneIcon, Email as EmailIcon, Home as HomeIcon, Verified as VerifiedIcon, People as PeopleIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getReceiverProfile } from '../services/receiverService';

const ReceiverProfile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getReceiverProfile();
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
                    {loading ? <Skeleton width={200} /> : "NGO Profile"}
                </Typography>
                {!loading && (
                    <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => navigate('/receiver/edit-profile')}
                    >
                        Edit Profile
                    </Button>
                )}
            </Box>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
                        {loading ? (
                            <Skeleton variant="circular" width={140} height={140} sx={{ mx: 'auto', mb: 2 }} />
                        ) : (
                            <Avatar
                                sx={{ width: 140, height: 140, mx: 'auto', mb: 2, bgcolor: 'secondary.main', fontSize: '3rem' }}
                            >
                                {profile?.name?.charAt(0)}
                            </Avatar>
                        )}
                        <Typography variant="h6" gutterBottom>
                            {loading ? <Skeleton width="60%" sx={{ mx: 'auto' }} /> : profile?.name}
                        </Typography>
                        {loading ? (
                            <Skeleton width="40%" sx={{ mx: 'auto' }} />
                        ) : (
                            <Chip
                                icon={<VerifiedIcon />}
                                label={profile?.verified}
                                color="success"
                                variant="outlined"
                                size="small"
                            />
                        )}
                    </Grid>
                    <Grid item xs={12} md={9}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            {loading ? <Skeleton width={200} /> : "Organization Details"}
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <BusinessIcon color="action" sx={{ mr: 1 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">Registration ID</Typography>
                                        <Typography variant="body1">
                                            {loading ? <Skeleton width="70%" /> : profile?.registrationId}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <PeopleIcon color="action" sx={{ mr: 1 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">Service Capacity</Typography>
                                        <Typography variant="body1">
                                            {loading ? <Skeleton width="50%" /> : profile?.capacity}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <EmailIcon color="action" sx={{ mr: 1 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">Official Email</Typography>
                                        <Typography variant="body1">
                                            {loading ? <Skeleton width="80%" /> : profile?.email}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <PhoneIcon color="action" sx={{ mr: 1 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">Phone Number</Typography>
                                        <Typography variant="body1">
                                            {loading ? <Skeleton width="60%" /> : profile?.phone}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Divider sx={{ my: 1 }} />
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', mt: 2 }}>
                                    <HomeIcon color="action" sx={{ mr: 1, mt: 0.5 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" color="text.secondary" display="block">Physical Address</Typography>
                                        <Typography variant="body1">
                                            {loading ? <Skeleton width="90%" /> : profile?.address}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    );
};

export default ReceiverProfile;

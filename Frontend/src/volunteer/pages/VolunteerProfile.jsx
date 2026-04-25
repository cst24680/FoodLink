
import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Avatar,
    Grid,
    Button,
    Divider,
    Skeleton,
    Stack,
    Chip
} from '@mui/material';
import {
    Email as EmailIcon,
    Phone as PhoneIcon,
    DirectionsCar as VehicleIcon,
    LocationOn as LocationIcon,
    FiberManualRecord as StatusIcon,
    Edit as EditIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getVolunteerProfile } from '../services/volunteerService';

const VolunteerProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getVolunteerProfile();
                setProfile(data);
            } catch (error) {
                console.error("Profile load failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    return (
        <Box maxWidth="md">
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={200} /> : "My Profile"}
            </Typography>

            <Paper sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, position: 'relative' }}>
                {!loading && (
                    <Button
                        variant="outlined"
                        startIcon={<EditIcon />}
                        sx={{ position: 'absolute', top: 24, right: 24, display: { xs: 'none', sm: 'flex' } }}
                        onClick={() => navigate('/volunteer/edit-profile')}
                    >
                        Edit Profile
                    </Button>
                )}

                <Grid container spacing={4} alignItems="center">
                    <Grid item xs={12} sm="auto">
                        {loading ? (
                            <Skeleton variant="circular" width={120} height={120} />
                        ) : (
                            <Avatar
                                sx={{ width: 120, height: 120, bgcolor: 'secondary.main', fontSize: '3rem' }}
                            >
                                {profile?.name?.charAt(0)}
                            </Avatar>
                        )}
                    </Grid>
                    <Grid item xs={12} sm>
                        <Stack spacing={1}>
                            <Typography variant="h5" fontWeight="bold">
                                {loading ? <Skeleton width={200} /> : profile?.name}
                            </Typography>
                            {loading ? (
                                <Skeleton width={120} />
                            ) : (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <StatusIcon sx={{ fontSize: 12, color: profile?.availability === 'Online' ? 'success.main' : 'text.disabled' }} />
                                    <Typography variant="body2" color="text.secondary">
                                        {profile?.availability} Status
                                    </Typography>
                                </Box>
                            )}
                            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                {loading ? (
                                    <>
                                        <Skeleton width={80} height={32} />
                                        <Skeleton width={80} height={32} />
                                    </>
                                ) : (
                                    <>
                                        <Chip label={`${profile?.tasksCompleted} Deliveries`} size="small" variant="outlined" color="success" />
                                        <Chip label={`${profile?.totalPoints} Points`} size="small" variant="outlined" color="secondary" />
                                    </>
                                )}
                            </Box>
                        </Stack>
                    </Grid>
                </Grid>

                <Divider sx={{ my: 4 }} />

                <Grid container spacing={3}>
                    {[
                        { icon: <EmailIcon />, label: "Email Address", value: profile?.email },
                        { icon: <PhoneIcon />, label: "Phone Number", value: profile?.phone },
                        { icon: <VehicleIcon />, label: "Vehicle Type", value: profile?.vehicleType },
                        { icon: <LocationIcon />, label: "City", value: profile?.city }
                    ].map((item, index) => (
                        <Grid item xs={12} sm={6} key={index}>
                            <DetailItem
                                icon={item.icon}
                                label={item.label}
                                value={loading ? <Skeleton width="60%" /> : item.value}
                            />
                        </Grid>
                    ))}
                </Grid>

                {!loading && (
                    <Box sx={{ mt: 4, display: { xs: 'block', sm: 'none' } }}>
                        <Button
                            fullWidth
                            variant="contained"
                            color="secondary"
                            startIcon={<EditIcon />}
                            onClick={() => navigate('/volunteer/edit-profile')}
                        >
                            Edit Profile
                        </Button>
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

const DetailItem = ({ icon, label, value }) => (
    <Box sx={{ display: 'flex', gap: 2 }}>
        <Box sx={{ color: 'text.secondary', display: 'flex', pt: 0.5 }}>
            {React.cloneElement(icon, { fontSize: 'small' })}
        </Box>
        <Box>
            <Typography variant="caption" color="text.secondary" display="block">
                {label}
            </Typography>
            <Typography variant="body1" fontWeight={500}>
                {value}
            </Typography>
        </Box>
    </Box>
);

export default VolunteerProfile;


import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    TextField,
    Button,
    MenuItem,
    Skeleton,
    Alert,
    Snackbar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { getVolunteerProfile, updateVolunteerProfile } from '../services/volunteerService';

const EditVolunteerProfile = () => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        vehicleType: '',
        city: '',
        availability: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getVolunteerProfile();
                setFormData({
                    name: data.name,
                    phone: data.phone,
                    vehicleType: data.vehicleType,
                    city: data.city,
                    availability: data.availability
                });
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateVolunteerProfile(formData);
            setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
            setTimeout(() => navigate('/volunteer/profile'), 1500);
        } catch (error) {
            setSnackbar({ open: true, message: 'Update failed. Try again.', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box maxWidth="sm">
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={200} /> : "Edit Profile"}
            </Typography>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                {loading ? (
                    <Grid container spacing={3}>
                        {[1, 2, 3, 4, 5].map((i) => (
                            <Grid item xs={12} key={i}>
                                <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} />
                            </Grid>
                        ))}
                        <Grid item xs={12} sx={{ mt: 2, display: 'flex', gap: 2 }}>
                            <Skeleton variant="rectangular" width="60%" height={42} sx={{ borderRadius: 1 }} />
                            <Skeleton variant="rectangular" width="30%" height={42} sx={{ borderRadius: 1 }} />
                        </Grid>
                    </Grid>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Vehicle Type"
                                    name="vehicleType"
                                    value={formData.vehicleType}
                                    onChange={handleChange}
                                    required
                                >
                                    <MenuItem value="None">None (Walking)</MenuItem>
                                    <MenuItem value="Bike">Bike</MenuItem>
                                    <MenuItem value="Car">Car</MenuItem>
                                    <MenuItem value="Van">Van</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Availability Status"
                                    name="availability"
                                    value={formData.availability}
                                    onChange={handleChange}
                                    required
                                >
                                    <MenuItem value="Online">Online</MenuItem>
                                    <MenuItem value="Offline">Offline</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="City"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} sx={{ mt: 2, display: 'flex', gap: 2 }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="secondary"
                                    size="large"
                                    disabled={saving}
                                    sx={{ flexGrow: 1 }}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={() => navigate('/volunteer/profile')}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                            </Grid>
                        </Grid>
                    </form>
                )}
            </Paper>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default EditVolunteerProfile;

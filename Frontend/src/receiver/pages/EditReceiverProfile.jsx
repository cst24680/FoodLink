import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Grid, Snackbar, Alert, Skeleton } from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getReceiverProfile, updateReceiverProfile } from '../services/receiverService';

const EditReceiverProfile = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        registrationId: '',
        capacity: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getReceiverProfile();
                setFormData({
                    name: data.name,
                    phone: data.phone,
                    address: data.address,
                    registrationId: data.registrationId,
                    capacity: data.capacity
                });
            } catch (error) {
                console.error("Error fetching profile", error);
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
            await updateReceiverProfile(formData);
            setSnackbar({ open: true, message: 'NGO Profile updated successfully!', severity: 'success' });
            setTimeout(() => navigate('/receiver/profile'), 1500);
        } catch (error) {
            setSnackbar({ open: true, message: 'Failed to update profile.', severity: 'error' });
            setSaving(false);
        }
    };

    return (
        <Box maxWidth="md">
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Button startIcon={<BackIcon />} onClick={() => navigate('/receiver/profile')} sx={{ mr: 2 }} disabled={loading}>Back</Button>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {loading ? <Skeleton width={250} /> : "Edit NGO Profile"}
                </Typography>
            </Box>

            <Paper component="form" onSubmit={handleSubmit} sx={{ p: 4, borderRadius: 4 }}>
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        {loading ? <Skeleton height={56} /> : (
                            <TextField
                                fullWidth
                                label="Organization Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        )}
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        {loading ? <Skeleton height={56} /> : (
                            <TextField
                                fullWidth
                                label="Registration ID"
                                name="registrationId"
                                value={formData.registrationId}
                                onChange={handleChange}
                                required
                            />
                        )}
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        {loading ? <Skeleton height={56} /> : (
                            <TextField
                                fullWidth
                                label="Service Capacity (e.g. 200 people/day)"
                                name="capacity"
                                value={formData.capacity}
                                onChange={handleChange}
                                required
                            />
                        )}
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        {loading ? <Skeleton height={56} /> : (
                            <TextField
                                fullWidth
                                label="Contact Phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        )}
                    </Grid>
                    <Grid item xs={12}>
                        {loading ? <Skeleton height={120} /> : (
                            <TextField
                                fullWidth
                                label="Organization Address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                multiline
                                rows={3}
                                required
                            />
                        )}
                    </Grid>
                    {!loading && (
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                            <Button variant="outlined" onClick={() => navigate('/receiver/profile')}>Cancel</Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<SaveIcon />}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </Grid>
                    )}
                </Grid>
            </Paper>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default EditReceiverProfile;

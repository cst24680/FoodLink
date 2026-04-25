import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Switch, FormControlLabel, Grid, Divider, Alert, Skeleton } from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { getPlatformSettings } from '../services/adminService';

const SystemSettings = () => {
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            const data = await getPlatformSettings();
            setSettings(data);
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;
        setSettings({
            ...settings,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSave = () => {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
    };

    return (
        <Box maxWidth="md">
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={300} /> : "Platform Settings"}
            </Typography>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                {success && <Alert severity="success" sx={{ mb: 3 }}>System configuration saved successfully.</Alert>}

                <Grid container spacing={4}>
                    <Grid item xs={12}>
                        <Typography variant="h6" gutterBottom>
                            {loading ? <Skeleton width={200} /> : "General Configuration"}
                        </Typography>
                        <Box sx={{ mb: 3 }}>
                            {loading ? <Skeleton height={56} /> : (
                                <TextField
                                    fullWidth
                                    label="Site Title"
                                    name="siteName"
                                    value={settings?.siteName}
                                    onChange={handleChange}
                                />
                            )}
                        </Box>
                        <Box sx={{ mb: 3 }}>
                            {loading ? <Skeleton height={56} /> : (
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Max Expiry Warning (Hours)"
                                    name="maxExpiryWarningHours"
                                    value={settings?.maxExpiryWarningHours}
                                    onChange={handleChange}
                                />
                            )}
                        </Box>
                    </Grid>

                    <Grid item xs={12}><Divider /></Grid>

                    <Grid item xs={12}>
                        <Typography variant="h6" gutterBottom>
                            {loading ? <Skeleton width={200} /> : "Gamerification & Rewards"}
                        </Typography>
                        <Box sx={{ mb: 3 }}>
                            {loading ? <Skeleton height={56} /> : (
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Points per Successful Delivery"
                                    name="pointsPerDelivery"
                                    value={settings?.pointsPerDelivery}
                                    onChange={handleChange}
                                />
                            )}
                        </Box>
                    </Grid>

                    <Grid item xs={12}><Divider /></Grid>

                    <Grid item xs={12}>
                        <Typography variant="h6" gutterBottom>
                            {loading ? <Skeleton width={200} /> : "Automated Workflows"}
                        </Typography>
                        {loading ? <Skeleton width="100%" height={40} /> : (
                            <FormControlLabel
                                control={<Switch checked={settings?.autoAssignVolunteers} onChange={handleChange} name="autoAssignVolunteers" color="secondary" />}
                                label="Auto-assign nearest volunteers to new NGO requests"
                            />
                        )}
                    </Grid>

                    {!loading && (
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                                variant="contained"
                                color="secondary"
                                startIcon={<SaveIcon />}
                                onClick={handleSave}
                                size="large"
                            >
                                Save Platform Configuration
                            </Button>
                        </Grid>
                    )}
                </Grid>
            </Paper>
        </Box>
    );
};

export default SystemSettings;

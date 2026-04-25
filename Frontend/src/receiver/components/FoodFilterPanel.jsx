import React from 'react';
import { Box, Paper, Typography, TextField, MenuItem, Slider, Grid, Chip, Stack } from '@mui/material';

const FoodFilterPanel = ({ filters, setFilters }) => {
    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSliderChange = (name) => (event, newValue) => {
        setFilters({ ...filters, [name]: newValue });
    };

    return (
        <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Filters</Typography>
            <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} sm={3}>
                    <TextField
                        select
                        fullWidth
                        label="Food Type"
                        name="foodType"
                        value={filters.foodType}
                        onChange={handleChange}
                        size="small"
                    >
                        <MenuItem value="All">All Types</MenuItem>
                        <MenuItem value="Veg">Veg Only</MenuItem>
                        <MenuItem value="Non-Veg">Non-Veg Only</MenuItem>
                    </TextField>
                </Grid>
                <Grid item xs={12} sm={3}>
                    <Typography variant="caption" color="text.secondary">Max Distance (km)</Typography>
                    <Slider
                        name="distance"
                        value={filters.distance}
                        onChange={handleSliderChange('distance')}
                        valueLabelDisplay="auto"
                        min={0}
                        max={20}
                        size="small"
                    />
                </Grid>
                <Grid item xs={12} sm={3}>
                    <TextField
                        select
                        fullWidth
                        label="Expiring Within"
                        name="expiry"
                        value={filters.expiry}
                        onChange={handleChange}
                        size="small"
                    >
                        <MenuItem value="Any">Any Time</MenuItem>
                        <MenuItem value="4">4 Hours</MenuItem>
                        <MenuItem value="12">12 Hours</MenuItem>
                        <MenuItem value="24">24 Hours</MenuItem>
                    </TextField>
                </Grid>
                <Grid item xs={12} sm={3}>
                    <TextField
                        fullWidth
                        label="Search Food/Donor"
                        name="search"
                        value={filters.search}
                        onChange={handleChange}
                        size="small"
                    />
                </Grid>
            </Grid>
        </Paper>
    );
};

export default FoodFilterPanel;

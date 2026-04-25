import React from 'react';
import { Card, CardContent, CardMedia, Typography, Box, Button, Chip, Stack, Alert } from '@mui/material';
import { AccessTime as TimeIcon, LocationOn as LocationIcon, Person as DonorIcon } from '@mui/icons-material';

const FoodCard = ({ food, onAccept, onReject }) => {
    const isExpiringSoon = () => {
        const expiry = new Date(food.expiryTime);
        const now = new Date();
        const hoursRemaining = (expiry - now) / (1000 * 60 * 60);
        return hoursRemaining > 0 && hoursRemaining < 6;
    };

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2, position: 'relative' }}>
            <CardMedia
                component="img"
                height="140"
                image="https://via.placeholder.com/300x140?text=Food+Image"
                alt={food.foodName}
            />
            <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="div" fontWeight="bold">
                        {food.foodName}
                    </Typography>
                    <Chip label={food.foodType} size="small" color={food.foodType === 'Veg' ? 'success' : 'error'} />
                </Box>

                <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                    {food.quantity}
                </Typography>

                <Stack spacing={1} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                        <LocationIcon sx={{ fontSize: 16, mr: 0.5 }} />
                        <Typography variant="caption">{food.pickupLocation}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                        <DonorIcon sx={{ fontSize: 16, mr: 0.5 }} />
                        <Typography variant="caption">{food.donorName}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', color: isExpiringSoon() ? 'error.main' : 'text.secondary' }}>
                        <TimeIcon sx={{ fontSize: 16, mr: 0.5 }} />
                        <Typography variant="caption">
                            Expires: {new Date(food.expiryTime).toLocaleString()}
                        </Typography>
                    </Box>
                </Stack>

                {isExpiringSoon() && (
                    <Alert severity="warning" sx={{ mb: 2, py: 0 }}>Expiring Soon!</Alert>
                )}

                <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
                    <Button
                        variant="contained"
                        fullWidth
                        color="primary"
                        onClick={() => onAccept(food.id)}
                    >
                        Accept
                    </Button>
                    <Button
                        variant="outlined"
                        fullWidth
                        color="inherit"
                        onClick={() => onReject(food.id)}
                    >
                        Reject
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};

export default FoodCard;

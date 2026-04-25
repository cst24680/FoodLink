import React from 'react';
import { Card, CardContent, Typography, Box, Avatar } from '@mui/material';

const StatsCard = ({ title, value, icon, color }) => {
    return (
        <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
                <Avatar
                    sx={{
                        bgcolor: `${color}.light`,
                        color: `${color}.main`,
                        width: 56,
                        height: 56,
                        mr: 2,
                        borderRadius: 2
                    }}
                >
                    {icon}
                </Avatar>
                <Box>
                    <Typography color="textSecondary" variant="body2" gutterBottom sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {title}
                    </Typography>
                    <Typography variant="h4" component="div" fontWeight="bold">
                        {value}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};

export default StatsCard;

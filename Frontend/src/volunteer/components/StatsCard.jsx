
import React from 'react';
import { Paper, Typography, Box, alpha } from '@mui/material';

const StatsCard = ({ title, value, icon, color }) => {
    return (
        <Paper
            sx={{
                p: 3,
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                border: '1px solid',
                borderColor: 'divider'
            }}
        >
            <Box
                sx={{
                    p: 1.5,
                    borderRadius: 3,
                    bgcolor: alpha(color, 0.1),
                    color: color,
                    display: 'flex'
                }}
            >
                {React.cloneElement(icon, { fontSize: 'medium' })}
            </Box>
            <Box>
                <Typography variant="h5" fontWeight="bold">{value}</Typography>
                <Typography variant="body2" color="text.secondary">{title}</Typography>
            </Box>
        </Paper>
    );
};

export default StatsCard;

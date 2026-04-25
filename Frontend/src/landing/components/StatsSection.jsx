
import React from 'react';
import {
    Box,
    Container,
    Grid,
    Typography,
    Paper,
    alpha,
    useTheme
} from '@mui/material';
import {
    Restaurant as FoodIcon,
    People as NGOIcon,
    VolunteerActivism as VolIcon,
    Favorite as HeartIcon
} from '@mui/icons-material';

const stats = [
    { label: 'Food Saved (kg)', value: '8,520+', icon: <FoodIcon />, color: '#4caf50' },
    { label: 'Meals Served', value: '12,400+', icon: <HeartIcon />, color: '#f44336' },
    { label: 'NGOs Connected', value: '42', icon: <NGOIcon />, color: '#673ab7' },
    { label: 'Active Volunteers', value: '85+', icon: <VolIcon />, color: '#ff9800' },
];

const StatsSection = () => {
    const theme = useTheme();

    return (
        <Box sx={{ mt: -8, mb: 10, position: 'relative', zIndex: 10 }}>
            <Container maxWidth="lg">
                <Grid container spacing={3}>
                    {stats.map((stat, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <Paper
                                sx={{
                                    p: 4,
                                    textAlign: 'center',
                                    borderRadius: 4,
                                    boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
                                    transition: 'transform 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-10px)'
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 60,
                                        height: 60,
                                        bgcolor: alpha(stat.color, 0.1),
                                        color: stat.color,
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mx: 'auto',
                                        mb: 2
                                    }}
                                >
                                    {React.cloneElement(stat.icon, { fontSize: 'large' })}
                                </Box>
                                <Typography variant="h4" fontWeight="bold" color="text.primary">
                                    {stat.value}
                                </Typography>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, mt: 0.5 }}>
                                    {stat.label}
                                </Typography>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default StatsSection;

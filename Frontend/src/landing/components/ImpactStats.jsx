import React from 'react';
import {
    Box,
    Container,
    Grid,
    Typography,
    alpha,
    useTheme
} from '@mui/material';
import {
    Restaurant as FoodIcon,
    People as NGOIcon,
    VolunteerActivism as VolIcon,
    Favorite as HeartIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const stats = [
    {
        label: 'Food Saved (kg)',
        value: '25,000+',
        icon: <FoodIcon />,
        color: '#4caf50'
    },
    {
        label: 'Meals Served',
        value: '100,000+',
        icon: <HeartIcon />,
        color: '#f44336'
    },
    {
        label: 'NGOs Connected',
        value: '150+',
        icon: <NGOIcon />,
        color: '#673ab7'
    },
    {
        label: 'Active Volunteers',
        value: '300+',
        icon: <VolIcon />,
        color: '#ff9800'
    },
];

const ImpactStats = () => {
    const theme = useTheme();

    return (
        <Box
            sx={{
                py: { xs: 15, md: 20 },
                position: 'relative',
                color: 'white',
                bgcolor: '#1a1f1a',
                overflow: 'hidden',
                textAlign: 'center'
            }}
        >
            {/* Abstract Background Shapes */}
            <Box
                component={motion.div}
                animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                sx={{
                    position: 'absolute',
                    top: -200,
                    left: -200,
                    width: 600,
                    height: 600,
                    opacity: 0.1,
                    background: `radial-gradient(circle, ${theme.palette.primary.main} 0%, transparent 70%)`
                }}
            />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                <Grid container spacing={6} justifyContent="center">
                    {stats.map((stat, index) => (
                        <Grid item xs={6} md={3} key={index}>
                            <Box
                                component={motion.div}
                                initial={{ opacity: 0, scale: 0.5 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, type: 'spring', stiffness: 100 }}
                                whileHover={{ scale: 1.1 }}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: '50%',
                                        bgcolor: alpha(stat.color, 0.2),
                                        color: stat.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 3,
                                        boxShadow: `0 0 30px ${alpha(stat.color, 0.3)}`
                                    }}
                                >
                                    {React.cloneElement(stat.icon, { sx: { fontSize: 40 } })}
                                </Box>
                                <Typography
                                    variant="h2"
                                    fontWeight="900"
                                    sx={{
                                        mb: 1,
                                        fontSize: { xs: '2.5rem', md: '3.5rem' },
                                        color: 'white'
                                    }}
                                >
                                    {stat.value}
                                </Typography>
                                <Typography
                                    variant="subtitle1"
                                    sx={{
                                        opacity: 0.7,
                                        textTransform: 'uppercase',
                                        letterSpacing: 2,
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {stat.label}
                                </Typography>
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default ImpactStats;

import React from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    useTheme,
    alpha
} from '@mui/material';
import {
    Restaurant as DonateIcon,
    LocalShipping as TransportIcon,
    VolunteerActivism as DistributeIcon,
    EmojiEmotions as EnjoyIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const steps = [
    {
        title: 'Post Surplus',
        desc: 'Donors easily list surplus food.',
        icon: <DonateIcon />,
        color: '#4caf50'
    },
    {
        title: 'Match & Assign',
        desc: 'System notifies nearby volunteers.',
        icon: <TransportIcon />,
        color: '#2196f3'
    },
    {
        title: 'Pickup & Drop',
        desc: 'Transport to the destination.',
        icon: <DistributeIcon />,
        color: '#ff9800'
    },
    {
        title: 'Feed & Smile',
        desc: 'Saves hunger and reduces waste.',
        icon: <EnjoyIcon />,
        color: '#f44336'
    }
];

const HowItWorks = () => {
    const theme = useTheme();

    return (
        <Box sx={{ py: 20, bgcolor: '#f8f9fa', overflow: 'hidden' }}>
            <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
                <Box sx={{ mb: 15 }}>
                    <Typography
                        variant="overline"
                        color="primary"
                        fontWeight="bold"
                        sx={{ letterSpacing: 3 }}
                    >
                        SIMPLE PROCESS
                    </Typography>
                    <Typography
                        variant="h2"
                        fontWeight="900"
                        sx={{ mt: 1, fontSize: { xs: '2.5rem', md: '4rem' } }}
                    >
                        How It Works
                    </Typography>
                </Box>

                <Box sx={{ position: 'relative', maxWidth: 900, mx: 'auto' }}>
                    {/* Connecting Line */}
                    <Box
                        component={motion.div}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                        viewport={{ once: true }}
                        sx={{
                            position: 'absolute',
                            top: 40,
                            left: 0,
                            right: 0,
                            height: 2,
                            bgcolor: alpha(theme.palette.divider, 0.5),
                            zIndex: 0,
                            display: { xs: 'none', md: 'block' }
                        }}
                    />

                    <Grid container spacing={4} justifyContent="center">
                        {steps.map((step, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Box
                                    component={motion.div}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.2, duration: 0.6 }}
                                    sx={{ position: 'relative', zIndex: 1 }}
                                >
                                    <Box
                                        component={motion.div}
                                        whileHover={{ scale: 1.2, rotate: 10 }}
                                        transition={{ type: 'spring', stiffness: 300 }}
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            borderRadius: '50%',
                                            bgcolor: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mx: 'auto',
                                            mb: 4,
                                            border: '2px solid',
                                            borderColor: alpha(step.color, 0.3),
                                            boxShadow: `0 10px 30px ${alpha(step.color, 0.2)}`,
                                            position: 'relative'
                                        }}
                                    >
                                        <Box sx={{ color: step.color }}>
                                            {React.cloneElement(step.icon, { sx: { fontSize: 35 } })}
                                        </Box>

                                        {/* Step Number Badge */}
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: -10,
                                                right: -10,
                                                width: 30,
                                                height: 30,
                                                borderRadius: '50%',
                                                bgcolor: step.color,
                                                color: 'white',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 'bold',
                                                fontSize: '0.875rem'
                                            }}
                                        >
                                            {index + 1}
                                        </Box>
                                    </Box>

                                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                                        {step.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 180, mx: 'auto' }}>
                                        {step.desc}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Container>
        </Box>
    );
};

export default HowItWorks;

import React from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    alpha,
    useTheme
} from '@mui/material';
import {
    Bolt as RealTimeIcon,
    MyLocation as DistanceIcon,
    LocalShipping as TrackingIcon,
    Dashboard as AdminIcon,
    NotificationsActive as AlertIcon,
    Insights as AnalyticsIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const featureList = [
    {
        title: 'Real-time Availability',
        desc: 'Instant updates on surplus food.',
        icon: <RealTimeIcon />,
        color: '#FFD700'
    },
    {
        title: 'Smart Matching',
        desc: 'Algorithms match donations accurately.',
        icon: <DistanceIcon />,
        color: '#4CAF50'
    },
    {
        title: 'Live Tracking',
        desc: 'Track deliveries in real-time.',
        icon: <TrackingIcon />,
        color: '#2196F3'
    },
    {
        title: 'Instant Notifications',
        desc: 'Stay updated at every step.',
        icon: <AlertIcon />,
        color: '#FF5722'
    },
    {
        title: 'Admin Controls',
        desc: 'Dashboard for total management.',
        icon: <AdminIcon />,
        color: '#607D8B'
    },
    {
        title: 'Impact Analytics',
        desc: 'Visualize data on food saved.',
        icon: <AnalyticsIcon />,
        color: '#9C27B0'
    }
];

const Features = () => {
    const theme = useTheme();

    return (
        <Box sx={{ py: 20, bgcolor: 'white', textAlign: 'center' }}>
            <Container maxWidth="lg">
                <Box sx={{ mb: 15, maxWidth: 800, mx: 'auto' }}>
                    <Typography
                        variant="overline"
                        color="primary"
                        fontWeight="bold"
                        sx={{ letterSpacing: 3 }}
                    >
                        CAPABILITIES
                    </Typography>
                    <Typography
                        variant="h2"
                        fontWeight="900"
                        sx={{ mt: 1, fontSize: { xs: '2.5rem', md: '4rem' } }}
                    >
                        Powerful Features
                    </Typography>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        sx={{ mt: 3, fontSize: '1.2rem' }}
                    >
                        Cutting-edge technology making food rescue efficient and scalable.
                    </Typography>
                </Box>

                <Grid container spacing={4} justifyContent="center">
                    {featureList.map((feature, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                            <Box
                                component={motion.div}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                            >
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        textAlign: 'center',
                                        borderRadius: 6,
                                        p: 2,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            borderColor: alpha(feature.color, 0.5),
                                            boxShadow: `0 20px 40px ${alpha(feature.color, 0.1)}`,
                                            transform: 'translateY(-10px)'
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <Box
                                            component={motion.div}
                                            whileHover={{ rotate: 360, scale: 1.1 }}
                                            transition={{ duration: 0.5 }}
                                            sx={{
                                                width: 70,
                                                height: 70,
                                                borderRadius: 3,
                                                bgcolor: alpha(feature.color, 0.1),
                                                color: feature.color,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 3
                                            }}
                                        >
                                            {React.cloneElement(feature.icon, { sx: { fontSize: 32 } })}
                                        </Box>
                                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            {feature.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {feature.desc}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default Features;

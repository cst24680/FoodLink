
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

const features = [
    {
        title: 'Real-time availability',
        desc: 'Instant updates on surplus food availability from local donors near you.',
        icon: <RealTimeIcon />
    },
    {
        title: 'Smart Matching',
        desc: 'Our algorithm matches food with NGOs based on distance and expiration priority.',
        icon: <DistanceIcon />
    },
    {
        title: 'Delivery Tracking',
        desc: 'End-to-end multi-state tracking from donation post to final delivery.',
        icon: <TrackingIcon />
    },
    {
        title: 'Admin Framework',
        desc: 'Powerful dashboard for monitoring logistics and approving community partners.',
        icon: <AdminIcon />
    },
    {
        title: 'Alerts & Notifications',
        desc: 'Email and push notifications for volunteers and NGOs when food is available.',
        icon: <AlertIcon />
    },
    {
        title: 'Impact Analytics',
        desc: 'Visualize your contribution with data-driven reports on food saved and lives impacted.',
        icon: <AnalyticsIcon />
    }
];

const FeaturesSection = () => {
    const theme = useTheme();

    return (
        <Box sx={{ py: 12, bgcolor: '#fdfdfd' }}>
            <Container maxWidth="lg">
                <Box sx={{ textAlign: 'center', mb: 8 }}>
                    <Typography variant="overline" color="primary" fontWeight="bold">
                        Platform Capabilities
                    </Typography>
                    <Typography variant="h2" fontWeight="bold" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
                        Powerful Features for Impact
                    </Typography>
                </Box>

                <Grid container spacing={3}>
                    {features.map((feature, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                            <Card
                                elevation={0}
                                sx={{
                                    height: '100%',
                                    borderRadius: 4,
                                    bgcolor: 'transparent',
                                    border: '1px solid',
                                    borderColor: alpha(theme.palette.divider, 0.5),
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        borderColor: 'primary.main',
                                        bgcolor: 'white',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                                    }
                                }}
                            >
                                <CardContent sx={{ p: 4 }}>
                                    <Box
                                        sx={{
                                            color: 'primary.main',
                                            mb: 2,
                                            '& svg': { fontSize: 40 }
                                        }}
                                    >
                                        {feature.icon}
                                    </Box>
                                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                                        {feature.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                        {feature.desc}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default FeaturesSection;

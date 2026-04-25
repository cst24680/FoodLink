
import React from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    alpha,
    useTheme,
    Stack
} from '@mui/material';
import {
    Store as DonorIcon,
    Business as NGOIcon,
    DirectionsCar as VolIcon,
    Security as AdminIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const roles = [
    {
        title: 'Donor',
        target: 'Restaurants, Hostels, Bakeries',
        desc: 'Post surplus food easily and track your social impact through your personalized dashboard.',
        icon: <DonorIcon />,
        color: '#2e7d32',
        path: '/register?role=donor'
    },
    {
        title: 'NGO / Receiver',
        target: 'Food Banks, Shelter Homes',
        desc: 'Receive real-time alerts for available food in your vicinity and manage requests efficiently.',
        icon: <NGOIcon />,
        color: '#1565c0',
        path: '/register?role=receiver'
    },
    {
        title: 'Volunteer',
        target: 'Drivers, Students, Citizens',
        desc: 'Join our logistics network to deliver food. Earn reward points and rank up based on your impact.',
        icon: <VolIcon />,
        color: '#e65100',
        path: '/register?role=volunteer'
    },
    {
        title: 'Platform Admin',
        target: 'System Moderators',
        desc: 'Oversee the entire ecosystem, approve community partners, and analyze platform growth.',
        icon: <AdminIcon />,
        color: '#37474f',
        path: '/login'
    }
];

const UserRolesSection = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: 12, bgcolor: '#f4fbf4' }}>
            <Container maxWidth="lg">
                <Box sx={{ textAlign: 'center', mb: 8 }}>
                    <Typography variant="overline" color="primary" fontWeight="bold">
                        Community Ecosystem
                    </Typography>
                    <Typography variant="h2" fontWeight="bold" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
                        A Role for Everyone
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    {roles.map((role, index) => (
                        <Grid item xs={12} sm={6} key={index}>
                            <Card
                                sx={{
                                    height: '100%',
                                    borderRadius: 5,
                                    overflow: 'hidden',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                                    border: '1px solid',
                                    borderColor: alpha(role.color, 0.1)
                                }}
                            >
                                <Grid container sx={{ height: '100%' }}>
                                    <Grid item xs={12} sm={4} sx={{
                                        bgcolor: alpha(role.color, 0.05),
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        p: 4
                                    }}>
                                        <Box sx={{ color: role.color, '& svg': { fontSize: 60 } }}>
                                            {role.icon}
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} sm={8}>
                                        <CardContent sx={{ p: 4 }}>
                                            <Typography variant="h5" fontWeight="bold" gutterBottom>{role.title}</Typography>
                                            <Typography variant="caption" sx={{ color: role.color, fontWeight: 'bold', display: 'block', mb: 1.5, textTransform: 'uppercase' }}>
                                                {role.target}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, minHeight: 60 }}>
                                                {role.desc}
                                            </Typography>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                onClick={() => navigate(role.path)}
                                                sx={{
                                                    bgcolor: role.color,
                                                    '&:hover': { bgcolor: alpha(role.color, 0.9) }
                                                }}
                                            >
                                                Join as {role.title}
                                            </Button>
                                        </CardContent>
                                    </Grid>
                                </Grid>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default UserRolesSection;

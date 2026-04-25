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
    useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
    Storefront as DonorIcon,
    VolunteerActivism as NgoIcon,
    EmojiPeople as VolunteerIcon,
    AdminPanelSettings as AdminIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const roles = [
    {
        title: 'Food Donor',
        desc: 'Restaurants & hotels curbing waste.',
        icon: <DonorIcon />,
        color: '#2e7d32',
        path: '/register?role=donor',
        action: 'Start Donating'
    },
    {
        title: 'NGO / Receiver',
        desc: 'Organizations feeding the hungry.',
        icon: <NgoIcon />,
        color: '#1565c0',
        path: '/register?role=receiver',
        action: 'Get Food'
    },
    {
        title: 'Volunteer',
        desc: 'Heroes bridging the gap.',
        icon: <VolunteerIcon />,
        color: '#e65100',
        path: '/register?role=volunteer',
        action: 'Join Us'
    },
    {
        title: 'Platform Admin',
        desc: 'Ensuring ecosystem integrity.',
        icon: <AdminIcon />,
        color: '#37474f',
        path: '/login',
        action: 'Login'
    }
];

const UserRoles = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: 20, bgcolor: '#f8f9fa' }}>
            <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
                <Box sx={{ mb: 12, maxWidth: 800, mx: 'auto' }}>
                    <Typography
                        variant="overline"
                        color="primary"
                        fontWeight="bold"
                        sx={{ letterSpacing: 3 }}
                    >
                        ECOSYSTEM
                    </Typography>
                    <Typography
                        variant="h2"
                        fontWeight="900"
                        sx={{ mt: 1, fontSize: { xs: '2.5rem', md: '4rem' } }}
                    >
                        Join the Movement
                    </Typography>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        sx={{ mt: 3, fontSize: '1.2rem', maxWidth: 600, mx: 'auto' }}
                    >
                        Whether you give, receive, or deliver, your role is vital to our mission.
                    </Typography>
                </Box>

                <Grid container spacing={4} justifyContent="center">
                    {roles.map((role, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <Box
                                component={motion.div}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                            >
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        textAlign: 'center',
                                        borderRadius: 4,
                                        p: 2,
                                        bgcolor: 'white',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            transform: 'translateY(-15px)',
                                            boxShadow: `0 25px 50px ${alpha(role.color, 0.15)}`,
                                            borderColor: 'transparent'
                                        }
                                    }}
                                >
                                    <CardContent sx={{ width: '100%' }}>
                                        <Box
                                            component={motion.div}
                                            whileHover={{ scale: 1.1, rotate: [0, -10, 10, 0] }}
                                            transition={{ duration: 0.5 }}
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: '50%',
                                                bgcolor: alpha(role.color, 0.1),
                                                color: role.color,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 3
                                            }}
                                        >
                                            {React.cloneElement(role.icon, { sx: { fontSize: 35 } })}
                                        </Box>

                                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            {role.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 4, height: 40 }}>
                                            {role.desc}
                                        </Typography>

                                        <Button
                                            variant="outlined"
                                            fullWidth
                                            onClick={() => navigate(role.path)}
                                            sx={{
                                                color: role.color,
                                                borderColor: alpha(role.color, 0.5),
                                                fontWeight: 'bold',
                                                borderWidth: 2,
                                                borderRadius: 2,
                                                '&:hover': {
                                                    borderWidth: 2,
                                                    bgcolor: role.color,
                                                    color: 'white',
                                                    borderColor: role.color
                                                }
                                            }}
                                        >
                                            {role.action}
                                        </Button>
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

export default UserRoles;

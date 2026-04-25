import React from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Avatar,
    Rating,
    alpha,
    useTheme
} from '@mui/material';
import { FormatQuote as QuoteIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';

const testimonials = [
    {
        name: 'Sarah Chen',
        role: 'Proprietor, The Green Kitchen',
        content: 'Knowing our surplus feeds hungry families gives our team a real sense of purpose.',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
        rating: 5
    },
    {
        name: 'David Miller',
        role: 'City Food Bank',
        content: 'The real-time updates allow us to manage logistics without traditional bottleneck delays.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
        rating: 5
    },
    {
        name: 'Elena Rodriguez',
        role: 'Community Volunteer',
        content: 'It is rewarding to be the final link in this beautiful chain of giving.',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
        rating: 5
    }
];

const Testimonials = () => {
    const theme = useTheme();

    return (
        <Box sx={{ py: 20, bgcolor: '#fdfdfd', textAlign: 'center' }}>
            <Container maxWidth="lg">
                <Box sx={{ mb: 12, maxWidth: 800, mx: 'auto' }}>
                    <Typography
                        component={motion.div}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        variant="overline"
                        color="primary"
                        fontWeight="bold"
                        sx={{ letterSpacing: 3 }}
                    >
                        COMMUNITY
                    </Typography>
                    <Typography
                        component={motion.h2}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true }}
                        variant="h2"
                        fontWeight="900"
                        sx={{ mt: 1, fontSize: { xs: '2.5rem', md: '4rem' } }}
                    >
                        Real Stories
                    </Typography>
                </Box>

                <Grid container spacing={6} justifyContent="center">
                    {testimonials.map((item, index) => (
                        <Grid item xs={12} md={4} key={index}>
                            <Box
                                component={motion.div}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.2 }}
                            >
                                <Card
                                    elevation={0}
                                    sx={{
                                        border: 'none',
                                        bgcolor: 'transparent',
                                        position: 'relative',
                                        overflow: 'visible'
                                    }}
                                >
                                    <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                                        <Box
                                            component={motion.div}
                                            whileHover={{ scale: 1.1 }}
                                            sx={{
                                                mx: 'auto',
                                                mb: 3,
                                                width: 100,
                                                height: 100,
                                                borderRadius: '50%',
                                                p: 0.5,
                                                bgcolor: 'white',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                                            }}
                                        >
                                            <Avatar
                                                src={item.avatar}
                                                alt={item.name}
                                                sx={{ width: '100%', height: '100%' }}
                                            />
                                        </Box>

                                        <QuoteIcon sx={{ fontSize: 40, color: alpha(theme.palette.primary.main, 0.2), mb: 2 }} />

                                        <Typography variant="h6" sx={{ mb: 3, lineHeight: 1.6, fontStyle: 'italic', fontWeight: 'bold' }}>
                                            "{item.content}"
                                        </Typography>

                                        <Typography variant="subtitle1" fontWeight="900" color="primary">
                                            {item.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ letterSpacing: 1 }}>
                                            {item.role.toUpperCase()}
                                        </Typography>

                                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                                            <Rating value={item.rating} precision={0.5} readOnly size="small" />
                                        </Box>
                                    </CardContent>

                                    {/* Decorative Background Card */}
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 40,
                                            left: 20,
                                            right: 20,
                                            bottom: -20,
                                            bgcolor: 'white',
                                            borderRadius: 4,
                                            zIndex: 0,
                                            boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
                                            display: { xs: 'none', md: 'block' }
                                        }}
                                    />
                                </Card>
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default Testimonials;

import React from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    alpha,
    useTheme
} from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const AboutSection = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: { xs: 12, md: 18 }, bgcolor: 'white', overflow: 'hidden', position: 'relative' }}>
            <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
                <Box
                    component={motion.div}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    sx={{ maxWidth: 800, mx: 'auto', mb: 8, position: 'relative', zIndex: 2 }}
                >
                    <Typography
                        variant="overline"
                        color="primary"
                        fontWeight="900"
                        sx={{
                            letterSpacing: 3,
                            display: 'block',
                            mb: 2,
                            fontSize: '0.9rem'
                        }}
                    >
                        OUR MISSION
                    </Typography>
                    <Typography
                        variant="h1"
                        fontWeight="900"
                        sx={{
                            fontSize: { xs: '2.5rem', md: '4.5rem' },
                            mb: 4,
                            lineHeight: 1.1,
                            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                            backgroundClip: 'text',
                            textFillColor: 'transparent',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Technology Meets Compassion
                    </Typography>
                    <Typography
                        variant="h5"
                        color="text.secondary"
                        sx={{
                            fontSize: { xs: '1.1rem', md: '1.4rem' },
                            lineHeight: 1.8,
                            mb: 5,
                            fontWeight: 400
                        }}
                    >
                        Food Link bridges the gap between surplus and scarcity. We believe that hunger is a logistics problem, not just a resource problem.
                    </Typography>

                    <Button
                        component={motion.button}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForward />}
                        sx={{
                            borderRadius: 50,
                            px: 5,
                            py: 2,
                            fontSize: '1.1rem',
                            fontWeight: 'bold',
                            boxShadow: `0 20px 40px ${alpha(theme.palette.primary.main, 0.3)}`
                        }}
                    >
                        Our Story
                    </Button>
                </Box>

                <Box
                    component={motion.div}
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.2 }}
                    sx={{ position: 'relative', maxWidth: 1000, mx: 'auto' }}
                >
                    <Box
                        component="img"
                        src="https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
                        alt="Volunteers distributing food"
                        sx={{
                            width: '100%',
                            borderRadius: { xs: 4, md: 8 },
                            boxShadow: '0 40px 80px -20px rgba(0,0,0,0.2)'
                        }}
                    />

                    {/* Floating Stat Card Centered Overlap */}
                    <Box
                        component={motion.div}
                        initial={{ y: 50, opacity: 0 }}
                        whileInView={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
                        sx={{
                            position: 'absolute',
                            bottom: -40,
                            left: '50%',
                            transform: 'translateX(-50%) !important', // Force center
                            bgcolor: 'white',
                            px: 6,
                            py: 4,
                            borderRadius: 4,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            minWidth: 300
                        }}
                    >
                        <Typography variant="h2" fontWeight="900" color="primary" sx={{ fontSize: '3.5rem', lineHeight: 1 }}>
                            1M+
                        </Typography>
                        <Typography variant="subtitle1" color="text.secondary" fontWeight="bold" sx={{ mt: 1 }}>
                            Meals Rescued & Delivered
                        </Typography>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default AboutSection;

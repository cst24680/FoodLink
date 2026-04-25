import React from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    alpha,
    useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const CTA = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: 20, position: 'relative', overflow: 'hidden', textAlign: 'center', color: 'white' }}>
            {/* Background Image with Overlay */}
            <Box
                component={motion.div}
                initial={{ scale: 1.2 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 10, ease: 'linear' }} // Slow zoom out
                viewport={{ once: true }}
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: 'url("https://images.unsplash.com/photo-1550524513-31705d58fe84?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    zIndex: -1,
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `linear-gradient(to bottom, ${alpha(theme.palette.primary.dark, 0.8)}, ${alpha(theme.palette.secondary.dark, 0.9)})`,
                    }
                }}
            />

            <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
                <Typography
                    component={motion.h2}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, type: 'spring' }}
                    viewport={{ once: true }}
                    variant="h1"
                    fontWeight="900"
                    sx={{
                        fontSize: { xs: '3rem', md: '5rem' },
                        mb: 4,
                        lineHeight: 1
                    }}
                >
                    Be the Change.
                </Typography>
                <Typography
                    component={motion.p}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    viewport={{ once: true }}
                    variant="h5"
                    sx={{ mb: 8, opacity: 0.9, fontWeight: 300, maxWidth: 600, mx: 'auto' }}
                >
                    Join thousands of donors, NGO partners, and volunteers who are
                    working together to reduce waste and save lives.
                </Typography>

                <Box
                    component={motion.div}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    viewport={{ once: true }}
                >
                    <Button
                        component={motion.button}
                        whileHover={{ scale: 1.05, backgroundColor: 'white', color: theme.palette.primary.main }}
                        whileTap={{ scale: 0.95 }}
                        variant="outlined"
                        size="large"
                        onClick={() => navigate('/login')}
                        sx={{
                            borderColor: 'white',
                            color: 'white',
                            px: 8,
                            py: 3,
                            borderRadius: 50,
                            fontSize: '1.2rem',
                            fontWeight: '900',
                            borderWidth: 2,
                            textTransform: 'uppercase',
                            letterSpacing: 2,
                            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                            '&:hover': {
                                borderWidth: 2,
                                borderColor: 'white',
                                boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
                            }
                        }}
                    >
                        Get Started Now
                    </Button>
                </Box>

                <Typography
                    component={motion.p}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 0.7 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    viewport={{ once: true }}
                    variant="body2"
                    sx={{ mt: 6, opacity: 0.7, letterSpacing: 1 }}
                >
                    JOIN 5,000+ COMMUNITY MEMBERS
                </Typography>
            </Container>
        </Box>
    );
};

export default CTA;

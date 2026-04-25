import React from 'react';
import {
    Box,
    Container,
    Typography,
    alpha,
    useTheme
} from '@mui/material';
import { motion } from 'framer-motion';

const RealWorldImpact = () => {
    const theme = useTheme();

    return (
        <Box
            sx={{
                py: { xs: 15, md: 25 },
                bgcolor: 'white',
                position: 'relative',
                overflow: 'hidden',
                textAlign: 'center'
            }}
        >
            <Container maxWidth="md">
                <Box
                    component={motion.div}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <Typography
                        variant="overline"
                        color="primary"
                        fontWeight="bold"
                        sx={{ letterSpacing: 3 }}
                    >
                        SUSTAINABILITY
                    </Typography>
                    <Typography
                        variant="h2"
                        fontWeight="900"
                        sx={{ mt: 2, mb: 4, fontSize: { xs: '2.5rem', md: '5rem' }, lineHeight: 1.1 }}
                    >
                        More Than Just <br />
                        <span style={{ color: theme.palette.primary.main }}>Technology</span>
                    </Typography>
                    <Typography
                        variant="h5"
                        color="text.secondary"
                        sx={{ mb: 8, lineHeight: 1.8, fontSize: { xs: '1.2rem', md: '1.5rem' }, fontWeight: 300 }}
                    >
                        It is a movement toward compassion and responsibility.
                        By reducing food waste, we protect the environment and bring dignity
                        to those facing hunger.
                    </Typography>

                    <Box
                        component={motion.div}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 }}
                        sx={{
                            position: 'relative',
                            borderRadius: 8,
                            overflow: 'hidden',
                            boxShadow: '0 50px 100px -20px rgba(0,0,0,0.25)',
                            mx: 'auto'
                        }}
                    >
                        <Box
                            component="img"
                            src="https://images.unsplash.com/photo-1599059813005-11265ba4b4ce?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
                            alt="Impact"
                            sx={{ width: '100%', display: 'block' }}
                        />
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                p: 4,
                                background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                                color: 'white'
                            }}
                        >
                            <Typography variant="h6" fontWeight="bold">
                                Protecting Our Planet
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8, maxWidth: 600, mx: 'auto', mt: 1 }}>
                                When food is wasted, resources are wasted. Together, we prevent unnecessary carbon emissions.
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default RealWorldImpact;

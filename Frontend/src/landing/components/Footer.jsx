import React from 'react';
import {
    Box,
    Container,
    Grid,
    Typography,
    IconButton,
    Link,
    Stack,
    alpha,
    useTheme
} from '@mui/material';
import {
    Facebook as FacebookIcon,
    Twitter as TwitterIcon,
    Instagram as InstagramIcon,
    LinkedIn as LinkedInIcon
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const Footer = () => {
    const theme = useTheme();

    return (
        <Box sx={{ bgcolor: '#0f110f', color: 'white', pt: 15, pb: 8, textAlign: 'center', overflow: 'hidden' }}>
            <Container maxWidth="md">
                <Box
                    component={motion.div}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <Typography
                        variant="h4"
                        fontWeight="900"
                        gutterBottom
                        sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, mb: 4 }}
                    >
                        Food<span style={{ color: theme.palette.primary.main }}>Link.</span>
                    </Typography>

                    <Typography variant="body1" sx={{ color: alpha('#fff', 0.6), maxWidth: 500, mx: 'auto', mb: 6, fontSize: '1.1rem', lineHeight: 1.8 }}>
                        Bridging the gap between surplus food and hunger through technology,
                        compassion, and community action.
                    </Typography>

                    {/* <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={{ xs: 2, md: 6 }}
                        justifyContent="center"
                        sx={{ mb: 8 }}
                    >
                        {['About Us', 'How It Works', 'Features', 'Roles', 'Register', 'Login'].map((text) => (
                            <Link
                                key={text}
                                component={RouterLink}
                                to={text === 'Login' ? '/login' : '/register'}
                                sx={{
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontWeight: 'bold',
                                    fontSize: '1rem',
                                    opacity: 0.8,
                                    transition: 'all 0.3s',
                                    '&:hover': { color: theme.palette.primary.main, opacity: 1, transform: 'translateY(-2px)' }
                                }}
                            >
                                {text}
                            </Link>
                        ))}
                    </Stack> */}

                    <Stack direction="row" spacing={2} justifyContent="center" sx={{ mb: 8 }}>
                        {[<FacebookIcon />, <TwitterIcon />, <InstagramIcon />, <LinkedInIcon />].map((icon, i) => (
                            <IconButton
                                key={i}
                                component={motion.button}
                                whileHover={{ scale: 1.2, backgroundColor: 'white', color: 'black' }}
                                whileTap={{ scale: 0.9 }}
                                sx={{
                                    color: 'white',
                                    bgcolor: alpha('#fff', 0.1),
                                    p: 1.5,
                                    transition: 'all 0.3s'
                                }}
                            >
                                {icon}
                            </IconButton>
                        ))}
                    </Stack>

                    <Box sx={{ borderTop: '1px solid', borderColor: alpha('#fff', 0.1), pt: 4, mt: 4 }}>
                        <Typography variant="caption" sx={{ color: alpha('#fff', 0.4), letterSpacing: 1 }}>
                            © {new Date().getFullYear()} FOOD LINK. ALL RIGHTS RESERVED.
                        </Typography>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default Footer;

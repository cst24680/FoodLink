
import React from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Stack,
    alpha,
    useTheme
} from '@mui/material';
import {
    ArrowForward as ArrowIcon,
    VolunteerActivism as DonateIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                minHeight: '100vh',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center', // This centers it if there's extra space, but pt will still work
                color: 'white',
                overflow: 'hidden'
            }}
        >
            {/* Background Image with Overlay */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    bgcolor: '#1a1f1a', // Dark fallback
                    backgroundImage: 'url("https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2070&auto=format&fit=crop")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center center',
                    backgroundRepeat: 'no-repeat',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(to right, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.2) 100%)',
                        zIndex: 1
                    }
                }}
            />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, pt: { xs: 12, md: 15 } }}>
                <Box sx={{ maxWidth: 700 }}>
                    <Box
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            px: 2,
                            py: 0.5,
                            borderRadius: 1,
                            bgcolor: alpha(theme.palette.primary.main, 0.9),
                            color: 'white',
                            mt: { xs: 4, md: 2 }, // Added margin top to lower position
                            mb: 4,
                        }}
                    >
                        <Typography variant="caption" fontWeight="bold" sx={{ letterSpacing: 2, textTransform: 'uppercase' }}>
                            Zero Waste • Zero Hunger
                        </Typography>
                    </Box>

                    <Typography
                        variant="h1"
                        sx={{
                            fontWeight: 900,
                            fontSize: { xs: '2.8rem', sm: '4rem', md: '5rem' },
                            lineHeight: 1.1,
                            mb: 3,
                            textShadow: '0 2px 10px rgba(0,0,0,0.3)'
                        }}
                    >
                        Reducing Food Waste. <br />
                        <span style={{ color: theme.palette.primary.light }}>Feeding Communities.</span>
                    </Typography>

                    <Typography
                        variant="h6"
                        sx={{
                            mb: 6,
                            maxWidth: 600,
                            lineHeight: 1.6,
                            opacity: 0.9,
                            fontWeight: 400
                        }}
                    >
                        Every day, tons of edible food go to waste while millions go hungry.
                        Our platform bridges this gap by connecting food donors, NGOs,
                        and volunteers through a smart, real-time system.
                    </Typography>

                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={3}
                    >
                        <Button
                            variant="contained"
                            size="large"
                            endIcon={<ArrowIcon />}
                            onClick={() => navigate('/register')}
                            sx={{
                                px: 6,
                                py: 2,
                                borderRadius: 1,
                                fontSize: '1.1rem',
                                fontWeight: 'bold'
                            }}
                        >
                            Get Started
                        </Button>
                        <Button
                            variant="outlined"
                            size="large"
                            startIcon={<DonateIcon />}
                            onClick={() => navigate('/register?role=donor')}
                            sx={{
                                px: 6,
                                py: 2,
                                borderRadius: 1,
                                fontSize: '1.1rem',
                                borderColor: 'white',
                                color: 'white',
                                borderWidth: 2,
                                '&:hover': {
                                    borderWidth: 2,
                                    borderColor: 'white',
                                    bgcolor: 'rgba(255,255,255,0.1)'
                                }
                            }}
                        >
                            Join as Donor
                        </Button>
                    </Stack>
                </Box>
            </Container>

            {/* Scroll Indicator */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 40,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: { xs: 'none', md: 'flex' },
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    opacity: 0.7
                }}
            >
                <Typography variant="caption" sx={{ letterSpacing: 2 }}>SCROLL</Typography>
                <Box sx={{ width: 1, height: 40, bgcolor: 'rgba(255,255,255,0.3)', position: 'relative' }}>
                    <Box sx={{ width: '100%', height: '30%', bgcolor: 'primary.main', position: 'absolute', top: 0 }} />
                </Box>
            </Box>
        </Box>
    );
};

export default HeroSection;

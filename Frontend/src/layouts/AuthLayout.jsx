import React from 'react';
import { Box, Container, Paper, Typography, alpha, useTheme } from '@mui/material';

const AuthLayout = ({ children, title, subtitle }) => {
    const theme = useTheme();

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.50',
                py: 8,
                px: 2,
            }}
        >
            <Container maxWidth="md">
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                        border: '1px solid',
                        borderColor: alpha(theme.palette.divider, 0.12),
                    }}
                >
                    {/* Left: text-only, no images */}
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: { md: 460 },
                            background: 'linear-gradient(160deg, #2e7d32 0%, #1b5e20 100%)',
                            p: 5,
                            color: 'white',
                            display: { xs: 'none', md: 'flex' },
                            flexDirection: 'column',
                            justifyContent: 'center',
                        }}
                    >
                        <Typography variant="h4" fontWeight="800" letterSpacing="-0.02em" gutterBottom>
                            {title || 'Join the Community'}
                        </Typography>
                        <Box sx={{ width: 48, height: 4, bgcolor: 'rgba(255,255,255,0.9)', mb: 3, borderRadius: 2 }} />
                        <Typography variant="body1" sx={{ opacity: 0.95, lineHeight: 1.7, maxWidth: 300 }}>
                            {subtitle || 'Connecting surplus food with hunger relief.'}
                        </Typography>
                    </Box>

                    {/* Right: form */}
                    <Box sx={{ flex: 1.15, p: { xs: 4, sm: 5 }, bgcolor: 'background.paper' }}>
                        {children}
                    </Box>
                </Paper>

                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 4 }}>
                    © {new Date().getFullYear()} Food Link. Dedicated to Sustainability and Community Support.
                </Typography>
            </Container>
        </Box>
    );
};

export default AuthLayout;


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
import { useNavigate } from 'react-router-dom';

const CTASection = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    return (
        <Box sx={{ py: 12, bgcolor: 'primary.main', position: 'relative', overflow: 'hidden' }}>
            {/* Background Decorations */}
            <Box
                sx={{
                    position: 'absolute',
                    top: -50,
                    right: -50,
                    width: 300,
                    height: 300,
                    borderRadius: '50%',
                    bgcolor: alpha('#fff', 0.1)
                }}
            />
            <Box
                sx={{
                    position: 'absolute',
                    bottom: -50,
                    left: -50,
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    bgcolor: alpha('#fff', 0.05)
                }}
            />

            <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ textAlign: 'center', color: 'white' }}>
                    <Typography
                        variant="h3"
                        fontWeight="bold"
                        gutterBottom
                        sx={{ fontSize: { xs: '1.8rem', md: '2.5rem' } }}
                    >
                        Ready to Make a Difference?
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 6, opacity: 0.9, fontWeight: 400 }}>
                        Join the movement to reduce food waste and feed lives. <br />
                        Our community is waiting for heroes like you.
                    </Typography>

                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        justifyContent="center"
                    >

                        <Button
                            variant="outlined"
                            size="large"
                            onClick={() => navigate('/login')}
                            sx={{
                                borderColor: 'white',
                                color: 'white',
                                px: 6,
                                py: 2,
                                borderRadius: 2,
                                fontSize: '1.1rem',
                                fontWeight: 'bold',
                                borderWidth: 2,
                                '&:hover': { borderWidth: 2, borderColor: 'white', bgcolor: alpha('#fff', 0.1) }
                            }}
                        >
                            Login
                        </Button>
                    </Stack>
                </Box>
            </Container>
        </Box>
    );
};

export default CTASection;

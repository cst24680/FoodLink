
import React from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Paper,
    alpha,
    useTheme
} from '@mui/material';
import {
    CheckCircle as CheckIcon,
    Public as PlanetIcon,
    Agriculture as EcoIcon,
    Groups as SocialIcon
} from '@mui/icons-material';

const impacts = [
    { text: 'Reduces landfill gas emissions significantly.', icon: <EcoIcon /> },
    { text: 'Optimizes resources used in food production.', icon: <PlanetIcon /> },
    { text: 'Directly addresses local food insecurity.', icon: <SocialIcon /> },
    { text: 'Promotes circular economy principles.', icon: <EcoIcon /> }
];

const ImpactSection = () => {
    const theme = useTheme();

    return (
        <Box sx={{ py: 15, bgcolor: 'white' }}>
            <Container maxWidth="lg">
                <Grid container spacing={8} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <Box
                            sx={{
                                position: 'relative',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: -20,
                                    left: -20,
                                    width: 100,
                                    height: 100,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    borderRadius: 3,
                                    zIndex: 0
                                }
                            }}
                        >
                            <Box
                                component="img"
                                src="https://cdni.iconscout.com/illustration/premium/thumb/social-community-doing-charity-2527787-2114658.png"
                                alt="Environmental and Social Impact"
                                sx={{
                                    width: '100%',
                                    borderRadius: 8,
                                    position: 'relative',
                                    zIndex: 1,
                                    filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.08))'
                                }}
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box>
                            <Typography variant="overline" color="primary" fontWeight="bold">
                                Environmental & Social Responsibility
                            </Typography>
                            <Typography variant="h2" fontWeight="bold" gutterBottom sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' } }}>
                                Why This Matters
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8, fontSize: '1.1rem' }}>
                                Food waste is a global crisis with devastating environmental and social consequences.
                                Our platform is more than just a tool; it's a movement towards a zero-hunger, zero-waste future.
                            </Typography>

                            <List spacing={2}>
                                {impacts.map((item, index) => (
                                    <ListItem key={index} sx={{ px: 0, py: 1.5 }}>
                                        <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                                            <CheckIcon />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={item.text}
                                            primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
                                        />
                                    </ListItem>
                                ))}
                            </List>

                            <Paper
                                elevation={0}
                                sx={{
                                    mt: 6,
                                    p: 3,
                                    bgcolor: '#f5f5f5',
                                    borderRadius: 3,
                                    borderLeft: '5px solid',
                                    borderColor: 'primary.main'
                                }}
                            >
                                <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                                    "Approximately 1/3 of all food produced for human consumption is wasted globally.
                                    At the same time, millions go to bed hungry. We bridge this gap."
                                </Typography>
                            </Paper>
                        </Box>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default ImpactSection;

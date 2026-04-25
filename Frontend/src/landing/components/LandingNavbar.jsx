
import React, { useState, useEffect } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    Container,
    IconButton,
    Drawer,
    List,
    ListItem,
    ListItemText,
    alpha,
    useTheme,
    useMediaQuery
} from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

const navLinks = [
    { title: 'Home', path: '#' },
    { title: 'How It Works', path: '#how-it-works' },
    { title: 'Features', path: '#features' },
    { title: 'Impact', path: '#impact' },
];

import { useAuth } from '../../context/AuthContext';

const LandingNavbar = () => {
    const { user, logout } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleDrawer = (open) => (event) => {
        if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
            return;
        }
        setMobileOpen(open);
    };

    const getDashboardPath = () => {
        if (!user) return '/login';
        switch (user.role) {
            case 'donor': return '/donor/dashboard';
            case 'receiver': return '/receiver/dashboard';
            case 'volunteer': return '/volunteer/dashboard';
            case 'admin': return '/admin/dashboard';
            default: return '/login';
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <AppBar
            position="fixed"
            elevation={scrolled ? 4 : 0}
            sx={{
                bgcolor: scrolled ? alpha('#fff', 0.95) : 'transparent',
                backdropFilter: scrolled ? 'blur(10px)' : 'none',
                color: scrolled ? 'text.primary' : 'white', // White when over dark hero
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                borderBottom: scrolled ? '1px solid' : 'none',
                borderColor: 'divider'
            }}
        >
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
                    <Typography
                        variant="h6"
                        fontWeight="bold"
                        sx={{
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            color: 'text.primary',
                            textDecoration: 'none'
                        }}
                        component={RouterLink}
                        to="/"
                    >
                        <span style={{ color: scrolled ? '#1a1a1a' : 'white' }}>Food</span>
                        <span style={{ color: '#4caf50', marginLeft: '4px' }}>Link</span>
                    </Typography>

                    {/* Desktop Navigation */}
                    {!isMobile && (
                        <Box sx={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            {navLinks.map((link) => (
                                <Link
                                    key={link.title}
                                    href={link.path}
                                    sx={{
                                        color: scrolled ? 'text.primary' : 'white',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                        fontSize: '0.9rem',
                                        transition: 'color 0.3s ease',
                                        '&:hover': { color: 'primary.main' }
                                    }}
                                >
                                    {link.title}
                                </Link>
                            ))}

                            {user ? (
                                <>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => navigate(getDashboardPath())}
                                        sx={{
                                            ml: 2,
                                            fontWeight: 'bold',
                                            color: scrolled ? 'primary.main' : 'white',
                                            borderColor: scrolled ? 'primary.main' : 'white',
                                            '&:hover': {
                                                borderColor: scrolled ? 'primary.dark' : alpha('#fff', 0.8),
                                                bgcolor: scrolled ? alpha(theme.palette.primary.main, 0.04) : alpha('#fff', 0.1)
                                            }
                                        }}
                                    >
                                        Dashboard
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        size="small"
                                        onClick={handleLogout}
                                        sx={{ fontWeight: 'bold' }}
                                    >
                                        Logout
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => navigate('/login')}
                                        sx={{
                                            ml: 2,
                                            fontWeight: 'bold',
                                            color: scrolled ? 'primary.main' : 'white',
                                            borderColor: scrolled ? 'primary.main' : 'white',
                                            '&:hover': {
                                                borderColor: scrolled ? 'primary.dark' : alpha('#fff', 0.8),
                                                bgcolor: scrolled ? alpha(theme.palette.primary.main, 0.04) : alpha('#fff', 0.1)
                                            }
                                        }}
                                    >
                                        Login
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="small"
                                        onClick={() => navigate('/register')}
                                        sx={{
                                            fontWeight: 'bold',
                                            boxShadow: scrolled ? theme.shadows[2] : 'none'
                                        }}
                                    >
                                        Get Started
                                    </Button>
                                </>
                            )}
                        </Box>
                    )}

                    {/* Mobile Menu Toggle */}
                    {isMobile && (
                        <IconButton
                            edge="end"
                            onClick={toggleDrawer(true)}
                            sx={{ color: scrolled ? 'text.primary' : 'white' }}
                        >
                            <MenuIcon />
                        </IconButton>
                    )}
                </Toolbar>
            </Container>

            {/* Mobile Drawer */}
            <Drawer
                anchor="right"
                open={mobileOpen}
                onClose={toggleDrawer(false)}
            >
                <Box
                    sx={{ width: 250, p: 3 }}
                    role="presentation"
                >
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 4 }}>
                        <IconButton onClick={toggleDrawer(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <List>
                        {navLinks.map((link) => (
                            <ListItem button key={link.title} component="a" href={link.path} onClick={toggleDrawer(false)} sx={{ mb: 1 }}>
                                <ListItemText primary={link.title} primaryTypographyProps={{ fontWeight: 'bold' }} />
                            </ListItem>
                        ))}
                    </List>
                    <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button variant="outlined" fullWidth onClick={() => navigate('/login')}>Login</Button>
                        <Button variant="contained" fullWidth onClick={() => navigate('/register')}>Get Started</Button>
                    </Box>
                </Box>
            </Drawer>
        </AppBar>
    );
};

// Simple Link wrapper workaround for the above component if MUI Link is not imported
const Link = ({ children, href, sx }) => (
    <Box component="a" href={href} sx={sx}>{children}</Box>
);

export default LandingNavbar;

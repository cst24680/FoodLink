
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Box,
    Typography,
    TextField,
    Button,
    Alert,
    InputAdornment,
    IconButton,
    CircularProgress
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Email as EmailIcon,
    Lock as LockIcon
} from '@mui/icons-material';
import AuthLayout from '../layouts/AuthLayout';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const infoMessage = location.state?.message;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
        setError('');
    };

    const validateForm = () => {
        const err = {};
        const email = (formData.email || '').trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) err.email = 'Email is required';
        else if (!emailRegex.test(email)) err.email = 'Please enter a valid email address';

        if (!formData.password) err.password = 'Password is required';

        setFieldErrors(err);
        return Object.keys(err).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validateForm()) return;
        setIsLoading(true);
        try {
            const user = await login(formData.email.trim(), formData.password);
            switch (user.role) {
                case 'donor': navigate('/donor/dashboard'); break;
                case 'receiver': navigate('/receiver/dashboard'); break;
                case 'volunteer': navigate('/volunteer/dashboard'); break;
                case 'admin': navigate('/admin/dashboard'); break;
                default: navigate('/');
            }
        } catch (err) {
            const msg = err?.response?.data?.message || 'Invalid email or password.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome Back"
            subtitle="Sign in to your dashboard to manage donations and track your impact."
        >
            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            {infoMessage && <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>{infoMessage}</Alert>}

            <Box component="form" onSubmit={handleSubmit}>
                <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    margin="normal"
                    required
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <EmailIcon color="primary" sx={{ opacity: 0.7 }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    margin="normal"
                    required
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockIcon color="primary" sx={{ opacity: 0.7 }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                    sx={{ mb: 1 }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                    <Typography variant="caption" color="primary" sx={{ cursor: 'pointer', fontWeight: 'bold' }}>
                        Forgot password?
                    </Typography>
                </Box>

                <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    type="submit"
                    disabled={isLoading}
                    sx={{
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 'bold',
                        mb: 4
                    }}
                >
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                </Button>
            </Box>

            <Typography variant="body2" align="center" color="text.secondary">
                Don't have an account? <Link to="/register" style={{ color: '#4caf50', fontWeight: 'bold', textDecoration: 'none' }}>Sign Up</Link>
            </Typography>
        </AuthLayout>
    );
};

export default Login;

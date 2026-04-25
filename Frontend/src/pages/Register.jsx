
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Box,
    Typography,
    TextField,
    Button,
    Alert,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    CircularProgress,
    InputAdornment,
    IconButton
} from '@mui/material';
import {
    Person as PersonIcon,
    Email as EmailIcon,
    Lock as LockIcon,
    Phone as PhoneIcon,
    Visibility,
    VisibilityOff
} from '@mui/icons-material';
import AuthLayout from '../layouts/AuthLayout';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const navigate = useNavigate();
    const { register, logout } = useAuth();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
        setError('');
    };

    const validateForm = () => {
        const err = {};
        const name = (formData.name || '').trim();
        const email = (formData.email || '').trim();
        const phone = (formData.phone || '').trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[\d\s+\-()]{10,20}$/;

        if (name.length < 2) err.name = 'Name must be at least 2 characters';
        else if (name.length > 100) err.name = 'Name must be at most 100 characters';

        if (!email) err.email = 'Email is required';
        else if (!emailRegex.test(email)) err.email = 'Please enter a valid email address';

        if (phone && !phoneRegex.test(phone)) err.phone = 'Enter a valid phone number (10–20 digits)';

        if (!formData.password) err.password = 'Password is required';
        else if (formData.password.length < 6) err.password = 'Password must be at least 6 characters';

        if (formData.password !== formData.confirmPassword) err.confirmPassword = 'Passwords do not match';
        else if (!formData.confirmPassword) err.confirmPassword = 'Please confirm your password';

        if (!formData.role) err.role = 'Please select a role';

        setFieldErrors(err);
        return Object.keys(err).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validateForm()) return;

        setIsLoading(true);
        setSuccess('');
        try {
            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone?.trim() || '',
                password: formData.password,
                role: formData.role
            });
            const isDonor = formData.role === 'donor';
            logout();
            if (isDonor) {
                setSuccess('Registration successful. You can log in now.');
                setTimeout(() => navigate('/login', { state: { message: 'You can log in with your new account.' } }), 2500);
            } else {
                setSuccess('Registration successful. Your account is pending approval. You can log in once an administrator approves your account.');
                setTimeout(() => navigate('/login', { state: { message: 'Account pending approval. You can log in after admin approval.' } }), 2500);
            }
        } catch (err) {
            const msg = err?.response?.data?.message || 'Failed to create an account. Email might already be in use.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Join the Mission"
            subtitle="Start your journey towards a world with zero food waste and zero hunger."
        >
            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}

            <Box component="form" onSubmit={handleSubmit}>
                <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^[A-Za-z\s]+$/.test(val)) handleChange(e);
                    }}
                    margin="normal"
                    required
                    error={Boolean(fieldErrors.name)}
                    helperText={fieldErrors.name}
                    inputProps={{ maxLength: 100 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <PersonIcon color="primary" sx={{ opacity: 0.7 }} />
                            </InputAdornment>
                        ),
                    }}
                />
                <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                        const cleaned = e.target.value.replace(/[^0-9]/g, '');
                        setFormData((prev) => ({ ...prev, phone: cleaned }));
                        if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                        setError('');
                    }}
                    onKeyDown={(e) => {
                        const allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
                        if (allowed.includes(e.key) || (e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key))) return;
                        if (!/^[0-9]$/.test(e.key)) e.preventDefault();
                    }}
                    onPaste={(e) => {
                        e.preventDefault();
                        const pasted = (e.clipboardData.getData('text') || '').replace(/[^0-9]/g, '');
                        setFormData((prev) => ({ ...prev, phone: (prev.phone + pasted).slice(0, 15) }));
                    }}
                    margin="normal"
                    required
                    error={Boolean(fieldErrors.phone)}
                    helperText={fieldErrors.phone}
                    placeholder="e.g. 9876543210"
                    inputProps={{ maxLength: 15, inputMode: 'numeric', pattern: '[0-9]*' }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <PhoneIcon color="primary" sx={{ opacity: 0.7 }} />
                            </InputAdornment>
                        ),
                    }}
                />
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
                    inputProps={{ minLength: 6 }}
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
                />
                <TextField
                    fullWidth
                    label="Confirm Password"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    margin="normal"
                    required
                    error={Boolean(fieldErrors.confirmPassword)}
                    helperText={fieldErrors.confirmPassword}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                />

                <FormControl fullWidth margin="normal" required sx={{ mt: 2 }} error={Boolean(fieldErrors.role)}>
                    <InputLabel id="role-label">I am a...</InputLabel>
                    <Select
                        labelId="role-label"
                        id="role"
                        name="role"
                        value={formData.role}
                        label="I am a..."
                        onChange={handleChange}
                        sx={{ borderRadius: 2 }}
                    >
                        <MenuItem value="donor">Donor (Restaurant/Store)</MenuItem>
                        <MenuItem value="receiver">Receiver (NGO/Charity)</MenuItem>
                        <MenuItem value="volunteer">Volunteer (Individual)</MenuItem>

                    </Select>
                    {fieldErrors.role && <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>{fieldErrors.role}</Typography>}
                </FormControl>

                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={isLoading}
                    sx={{ mt: 4, mb: 3, py: 1.5, borderRadius: 2, fontWeight: 'bold' }}
                >
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign Up'}
                </Button>

                <Typography variant="body2" align="center" color="text.secondary">
                    Already have an account? <Link to="/login" style={{ color: '#4caf50', fontWeight: 'bold', textDecoration: 'none' }}>Sign In</Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
};

export default Register;

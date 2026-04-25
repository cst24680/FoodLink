import React, { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Typography,
    TextField,
    MenuItem,
    Button,
    Card,
    CardContent,
    Skeleton,
    Snackbar,
    Alert,
    FormControl,
    InputLabel,
    Select,
    Chip,
    alpha,
    useTheme,
} from '@mui/material';
import {
    Restaurant as FoodIcon,
    Place as PlaceIcon,
    Schedule as ScheduleIcon,
    Straighten as DistanceIcon,
    Refresh as RefreshIcon,
    MyLocation as MyLocationIcon,
    CheckCircle as AcceptIcon,
} from '@mui/icons-material';
import { getAvailableFood, acceptDonation } from '../services/receiverService';

const SORT_OPTIONS = [
    { value: 'newest', label: 'Newest' },
    { value: 'expiring', label: 'Expiring soon' },
    { value: 'distance', label: 'Nearest' },
];

const FOOD_TYPE_OPTIONS = [
    { value: '', label: 'All types' },
    { value: 'Veg', label: 'Veg' },
    { value: 'Non-Veg', label: 'Non-Veg' },
    { value: 'Both', label: 'Both' },
];

const AvailableFood = () => {
    const theme = useTheme();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('newest');
    const [filters, setFilters] = useState({
        food_type: '',
        location: '',
        expiry: '',
        lat: '',
        lng: '',
        radius_km: '',
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchDonations = async () => {
        setLoading(true);
        try {
            const data = await getAvailableFood(filters);
            setDonations(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
            setDonations([]);
            const msg = error?.message || (typeof error === 'string' ? error : 'Failed to load donations.');
            setSnackbar({ open: true, message: msg, severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonations();
    }, []);

    const handleFilterChange = (e) => {
        setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleApplyFilters = () => {
        fetchDonations();
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            setSnackbar({ open: true, message: 'Geolocation is not supported by your browser.', severity: 'warning' });
            return;
        }
        setSnackbar({ open: true, message: 'Getting your location…', severity: 'info' });
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setFilters((f) => ({
                    ...f,
                    lat: String(pos.coords.latitude.toFixed(5)),
                    lng: String(pos.coords.longitude.toFixed(5)),
                    radius_km: f.radius_km || '50',
                }));
                setSnackbar({ open: true, message: 'Location set. Click "Apply" to see nearby donations.', severity: 'success' });
            },
            () => {
                setSnackbar({ open: true, message: 'Could not get your location. Check permissions or try again.', severity: 'error' });
            },
            { enableHighAccuracy: true }
        );
    };

    const sortedDonations = useMemo(() => {
        const list = [...donations];
        if (sortBy === 'newest') {
            list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        } else if (sortBy === 'expiring') {
            list.sort((a, b) => new Date(a.expiry_time || a.expiryTime || 0) - new Date(b.expiry_time || b.expiryTime || 0));
        } else if (sortBy === 'distance') {
            list.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
        }
        return list;
    }, [donations, sortBy]);

    const handleAccept = async (id) => {
        try {
            await acceptDonation(id);
            setSnackbar({ open: true, message: 'Donation accepted successfully!', severity: 'success' });
            fetchDonations();
        } catch (error) {
            console.error(error);
            const msg = error?.message || (typeof error === 'string' ? error : 'Failed to accept donation.');
            setSnackbar({ open: true, message: msg, severity: 'error' });
        }
    };

    const getImageUrl = (d) => {
        const filename = d.image_url || d.image;
        if (!filename) return null;
        if (filename.startsWith('http')) return filename;
        return `${import.meta.env.VITE_API_URL || 'http://localhost:8800'}/uploads/${filename}`;
    };

    const isExpiringSoon = (expiryTime) => {
        if (!expiryTime) return false;
        const exp = new Date(expiryTime).getTime();
        const in24h = Date.now() + 24 * 60 * 60 * 1000;
        return exp <= in24h;
    };

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: 'auto',
                pb: 6,
            }}
        >
            {/* Hero */}
            <Box
                sx={{
                    mb: 4,
                    py: 4,
                    px: 3,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.14)} 0%, ${alpha(theme.palette.secondary?.main || theme.palette.primary.main, 0.08)} 100%)`,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}>
                        <FoodIcon />
                    </Box>
                    <Typography variant="h4" fontWeight="800" sx={{ letterSpacing: '-0.02em', color: 'text.primary' }}>
                        Available food
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520, pl: 6.5 }}>
                    Browse donations near you. Accept one to have a volunteer bring it to you.
                </Typography>
            </Box>

            {/* Filters & sort */}
            <Box
                sx={{
                    mb: 3,
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    border: '1px solid',
                    borderColor: alpha('#000', 0.06),
                }}
            >
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2 }}>
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel>Food type</InputLabel>
                        <Select name="food_type" value={filters.food_type} onChange={handleFilterChange} label="Food type">
                            {FOOD_TYPE_OPTIONS.map((opt) => (
                                <MenuItem key={opt.value || 'all'} value={opt.value}>{opt.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        size="small"
                        label="Location"
                        name="location"
                        value={filters.location}
                        onChange={handleFilterChange}
                        placeholder="Area or city"
                        sx={{ width: 160 }}
                    />
                    <TextField
                        select
                        size="small"
                        label="Expiry"
                        name="expiry"
                        value={filters.expiry}
                        onChange={handleFilterChange}
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value="imminent">Expiring in 24h</MenuItem>
                    </TextField>
                    <TextField
                        size="small"
                        label="Radius (km)"
                        name="radius_km"
                        value={filters.radius_km}
                        onChange={handleFilterChange}
                        placeholder="50"
                        type="number"
                        inputProps={{ min: 1, max: 500 }}
                        sx={{ width: 100 }}
                    />
                    <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<MyLocationIcon />}
                        onClick={handleUseMyLocation}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                    >
                        My location
                    </Button>
                    <Button
                        variant="contained"
                        size="medium"
                        onClick={handleApplyFilters}
                        disabled={loading}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 2.5 }}
                    >
                        Apply
                    </Button>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
                        Sort:
                    </Typography>
                    {SORT_OPTIONS.map((opt) => (
                        <Chip
                            key={opt.value}
                            label={opt.label}
                            onClick={() => setSortBy(opt.value)}
                            variant={sortBy === opt.value ? 'filled' : 'outlined'}
                            color={sortBy === opt.value ? 'primary' : 'default'}
                            size="small"
                            sx={{ fontWeight: sortBy === opt.value ? 600 : 500 }}
                        />
                    ))}
                    {!loading && (
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                            {sortedDonations.length} donation{sortedDonations.length !== 1 ? 's' : ''}
                        </Typography>
                    )}
                </Box>
            </Box>

            {/* Content */}
            {loading ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card key={i} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                            <Skeleton variant="rectangular" height={160} />
                            <CardContent>
                                <Skeleton width="50%" height={28} />
                                <Skeleton width="80%" sx={{ mt: 1 }} />
                                <Skeleton width="70%" />
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            ) : sortedDonations.length > 0 ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
                    {sortedDonations.map((donation) => {
                        const imageUrl = getImageUrl(donation);
                        const expiryTime = donation.expiry_time || donation.expiryTime;
                        const expiringSoon = isExpiringSoon(expiryTime);
                        return (
                            <Card
                                key={donation.id}
                                sx={{
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '1px solid',
                                    borderColor: alpha('#000', 0.08),
                                    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
                                    '&:hover': {
                                        boxShadow: 4,
                                        transform: 'translateY(-2px)',
                                    },
                                }}
                            >
                                <Box
                                    sx={{
                                        position: 'relative',
                                        height: 160,
                                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                                    }}
                                >
                                    {imageUrl ? (
                                        <Box
                                            component="img"
                                            src={imageUrl}
                                            alt={donation.food_type}
                                            sx={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                            }}
                                        />
                                    ) : (
                                        <Box
                                            sx={{
                                                width: '100%',
                                                height: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'text.disabled',
                                            }}
                                        >
                                            <FoodIcon sx={{ fontSize: 48 }} />
                                        </Box>
                                    )}
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            top: 10,
                                            left: 10,
                                            display: 'flex',
                                            gap: 0.75,
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <Chip
                                            label={donation.food_type}
                                            size="small"
                                            sx={{
                                                fontWeight: 700,
                                                bgcolor: alpha(theme.palette.background.paper, 0.95),
                                                backdropFilter: 'blur(8px)',
                                            }}
                                        />
                                        {expiringSoon && (
                                            <Chip
                                                label="Expiring soon"
                                                size="small"
                                                color="warning"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        )}
                                        {donation.distance_km != null && (
                                            <Chip
                                                icon={<DistanceIcon sx={{ fontSize: 14 }} />}
                                                label={`${Number(donation.distance_km).toFixed(1)} km`}
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    bgcolor: alpha(theme.palette.background.paper, 0.9),
                                                    fontWeight: 600,
                                                }}
                                            />
                                        )}
                                    </Box>
                                </Box>
                                <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                                    <Typography variant="subtitle1" fontWeight="700" sx={{ mb: 1 }}>
                                        {donation.quantity}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, color: 'text.secondary' }}>
                                        <PlaceIcon sx={{ fontSize: 18, mt: 0.25 }} />
                                        <Typography variant="body2" sx={{ flex: 1 }}>
                                            {donation.pickup_location || '—'}
                                        </Typography>
                                    </Box>
                                    {expiryTime && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
                                            <ScheduleIcon sx={{ fontSize: 16, color: expiringSoon ? 'error.main' : 'text.secondary' }} />
                                            <Typography variant="caption" color={expiringSoon ? 'error' : 'text.secondary'}>
                                                Expires {new Date(expiryTime).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                                <Box sx={{ p: 1.5, pt: 0 }}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="medium"
                                        startIcon={<AcceptIcon />}
                                        onClick={() => handleAccept(donation.id)}
                                        sx={{
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 700,
                                            py: 1.25,
                                        }}
                                    >
                                        Accept donation
                                    </Button>
                                </Box>
                            </Card>
                        );
                    })}
                </Box>
            ) : (
                <Box
                    sx={{
                        py: 8,
                        px: 3,
                        textAlign: 'center',
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                        border: '1px dashed',
                        borderColor: alpha(theme.palette.primary.main, 0.3),
                    }}
                >
                    <FoodIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1.5 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        No donations match your filters
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
                        Try a larger radius, different location, or check back later. You can also use “My location” and Apply to see what’s nearby.
                    </Typography>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={fetchDonations}
                        sx={{ mt: 2, borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                    >
                        Refresh
                    </Button>
                </Box>
            )}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ borderRadius: 2 }}
                    onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AvailableFood;

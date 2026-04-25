import React, { useState, useRef } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    MenuItem,
    Snackbar,
    Alert,
    CircularProgress,
    alpha,
    useTheme,
} from '@mui/material';
import {
    CloudUpload as CloudUploadIcon,
    Restaurant as FoodIcon,
    Place as PlaceIcon,
    Notes as NotesIcon,
    PhotoCamera as PhotoIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import LocationPicker from '../../components/LocationPicker';
import { postFood } from '../services/donorService';

const defaultLocation = { address: '', lat: null, lng: null };

const SectionCard = ({ icon: Icon, title, subtitle, children, sx = {} }) => (
    <Box
        sx={{
            p: 3,
            borderRadius: 3,
            bgcolor: 'background.paper',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            border: '1px solid',
            borderColor: alpha('#000', 0.06),
            ...sx,
        }}
    >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}>
                <Icon fontSize="small" />
            </Box>
            <Box>
                <Typography variant="subtitle1" fontWeight="700" color="text.primary">
                    {title}
                </Typography>
                {subtitle && (
                    <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
                )}
            </Box>
        </Box>
        {children}
    </Box>
);

export default function PostFoodPage() {
    const theme = useTheme();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        foodType: 'Veg',
        quantity: '',
        expiryTime: '',
        notes: '',
    });
    const [pickupLocation, setPickupLocation] = useState(defaultLocation);
    const [deliveryLocation, setDeliveryLocation] = useState(defaultLocation);
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const buildLocationString = (loc) => {
        if (!loc || !loc.address) return '';
        const coords = loc.lat != null && loc.lng != null ? ` (${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)})` : '';
        return loc.address + coords;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!pickupLocation.address && !pickupLocation.lat) {
            setSnackbar({ open: true, message: 'Please pin the pickup location on the map.', severity: 'warning' });
            return;
        }
        setLoading(true);
        try {
            const data = new FormData();
            data.append('food_type', formData.foodType);
            data.append('quantity', formData.quantity);
            data.append('expiry_time', formData.expiryTime);
            data.append('pickup_location', buildLocationString(pickupLocation));
            if (deliveryLocation.address || deliveryLocation.lat != null) {
                data.append('delivery_location', buildLocationString(deliveryLocation));
            }
            const fileInput = document.querySelector('input[type="file"]');
            if (fileInput?.files?.[0]) data.append('image', fileInput.files[0]);

            await postFood(data);
            setSnackbar({ open: true, message: 'Donation posted successfully.', severity: 'success' });
            setTimeout(() => navigate('/donor/active-donations'), 1200);
        } catch (error) {
            setSnackbar({ open: true, message: error?.message || 'Failed to post donation.', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: 'auto',
                pb: 6,
            }}
        >
            {/* Hero header */}
            <Box
                sx={{
                    mb: 4,
                    py: 4,
                    px: 3,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.12)} 0%, ${alpha(theme.palette.secondary?.main || theme.palette.primary.main, 0.06)} 100%)`,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                }}
            >
                <Typography
                    variant="h4"
                    fontWeight="800"
                    sx={{
                        letterSpacing: '-0.02em',
                        color: 'text.primary',
                        mb: 0.5,
                    }}
                >
                    Share surplus food
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480 }}>
                    Post what you have. Set pickup and delivery spots. We’ll help get it to people who need it.
                </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {/* What you're sharing */}
                    <SectionCard
                        icon={FoodIcon}
                        title="What you're sharing"
                        subtitle="Type, amount, and when it expires"
                    >
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            <TextField
                                select
                                fullWidth
                                label="Food type"
                                name="foodType"
                                value={formData.foodType}
                                onChange={handleChange}
                                required
                                size="medium"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            >
                                <MenuItem value="Veg">Veg</MenuItem>
                                <MenuItem value="Non-Veg">Non-Veg</MenuItem>
                                <MenuItem value="Both">Both</MenuItem>
                            </TextField>
                            <TextField
                                fullWidth
                                label="Quantity (e.g. 5 kg)"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                size="medium"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <TextField
                                fullWidth
                                label="Expiry date & time"
                                type="datetime-local"
                                name="expiryTime"
                                value={formData.expiryTime}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                required
                                size="medium"
                                sx={{ gridColumn: { xs: '1', sm: '1 / -1' }, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Box>
                    </SectionCard>

                    {/* Photo */}
                    <SectionCard
                        icon={PhotoIcon}
                        title="Food photo"
                        subtitle="Optional — add a photo of the food"
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Button
                                component="label"
                                variant="outlined"
                                startIcon={<CloudUploadIcon />}
                                fullWidth
                                sx={{
                                    py: 2.5,
                                    borderRadius: 2,
                                    borderStyle: 'dashed',
                                    borderWidth: 2,
                                    textTransform: 'none',
                                    fontWeight: 600,
                                }}
                            >
                                Upload image
                                <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleImageChange} />
                            </Button>
                            {imagePreview && (
                                <Box
                                    sx={{
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        bgcolor: alpha('#000', 0.04),
                                        aspectRatio: '16/10',
                                        maxHeight: 220,
                                    }}
                                >
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                </Box>
                            )}
                        </Box>
                    </SectionCard>

                    {/* Locations */}
                    <SectionCard
                        icon={PlaceIcon}
                        title="Pickup location"
                        subtitle="Where volunteers will collect the food"
                    >
                        <LocationPicker
                            label="Pin on map or use your location"
                            value={pickupLocation}
                            onChange={setPickupLocation}
                            height={260}
                        />
                    </SectionCard>

                    <SectionCard
                        icon={PlaceIcon}
                        title="Delivery location"
                        subtitle="Where the food should be delivered (optional)"
                    >
                        <LocationPicker
                            label="Pin on map or use your location"
                            value={deliveryLocation}
                            onChange={setDeliveryLocation}
                            height={260}
                        />
                    </SectionCard>

                    {/* Notes */}
                    <SectionCard icon={NotesIcon} title="Additional notes" subtitle="Any extra info for volunteers or receivers">
                        <TextField
                            fullWidth
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="e.g. dietary info, packaging, contact at gate…"
                            multiline
                            rows={3}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                    </SectionCard>

                    {/* Submit */}
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 2,
                            pt: 2,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Button
                            type="button"
                            variant="outlined"
                            onClick={() => navigate('/donor/active-donations')}
                            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FoodIcon />}
                            sx={{
                                borderRadius: 2,
                                px: 4,
                                py: 1.5,
                                textTransform: 'none',
                                fontWeight: 700,
                                boxShadow: 2,
                            }}
                        >
                            {loading ? 'Posting…' : 'Post donation'}
                        </Button>
                    </Box>
                </Box>
            </form>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}

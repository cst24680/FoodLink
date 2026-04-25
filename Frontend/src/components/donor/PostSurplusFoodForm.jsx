import React, { useState } from 'react';
import {
    Button,
    TextField,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Grid,
    Box,
    Typography
} from '@mui/material';
import { Add as AddIcon, CloudUpload as CloudUploadIcon } from '@mui/icons-material';

const PostSurplusFoodForm = ({ open, handleClose, handleSubmit, loading }) => {
    const [formData, setFormData] = useState({
        foodType: '',
        quantity: '',
        expiryTime: '',
        pickupLocation: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const onSubmit = () => {
        handleSubmit(formData);
        // Reset form is handled by parent or useEffect if needed, 
        // but for now keeping it simple.
        setFormData({
            foodType: '',
            quantity: '',
            expiryTime: '',
            pickupLocation: '',
        });
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Post Surplus Food</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ mb: 2 }}>
                    Details about the food you wish to donate.
                </DialogContentText>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            autoFocus
                            margin="dense"
                            name="foodType"
                            label="Food Type"
                            type="text"
                            fullWidth
                            variant="outlined"
                            required
                            value={formData.foodType}
                            onChange={handleChange}
                            placeholder="e.g., Rice, Curry, Bread"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            margin="dense"
                            name="quantity"
                            label="Quantity"
                            type="text"
                            fullWidth
                            variant="outlined"
                            required
                            value={formData.quantity}
                            onChange={handleChange}
                            placeholder="e.g., 5kg, 20 packets"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            margin="dense"
                            name="expiryTime"
                            label="Expiry Time"
                            type="text"
                            fullWidth
                            variant="outlined"
                            required
                            value={formData.expiryTime}
                            onChange={handleChange}
                            placeholder="e.g., 2 hours, Tomorrow"
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            margin="dense"
                            name="pickupLocation"
                            label="Pickup Location"
                            type="text"
                            fullWidth
                            variant="outlined"
                            required
                            value={formData.pickupLocation}
                            onChange={handleChange}
                            placeholder="Address"
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <Button
                            component="label"
                            variant="outlined"
                            startIcon={<CloudUploadIcon />}
                            fullWidth
                            sx={{ mt: 1, py: 1.5, borderStyle: 'dashed' }}
                        >
                            Upload Food Image
                            <input type="file" hidden accept="image/*" />
                        </Button>
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5, textAlign: 'center' }}>
                            *Image upload is simulated
                        </Typography>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="inherit">Cancel</Button>
                <Button onClick={onSubmit} variant="contained" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit Donation'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PostSurplusFoodForm;

import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Button,
    Stack,
    Chip,
    Skeleton,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Divider
} from '@mui/material';
import {
    Description as DocIcon,
    Verified as VerifyIcon,
    Cancel as RejectIcon,
    Business as NGOIcon,
    LocalPhone as PhoneIcon,
    Email as EmailIcon,
    Place as LocIcon,
    Inventory as CapIcon
} from '@mui/icons-material';
import { getPendingNGOs, approveNGO, rejectNGO } from '../services/adminService';

const NGOApproval = () => {
    const [ngos, setNgos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNGO, setSelectedNGO] = useState(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchNGOs();
    }, []);

    const fetchNGOs = async () => {
        setLoading(true);
        try {
            const data = await getPendingNGOs();
            setNgos(data);
        } catch (error) {
            showSnackbar("Failed to load requests", "error");
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity = "success") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleAction = async (id, action) => {
        setActionLoading(id);
        try {
            if (action === 'approve') {
                await approveNGO(id);
                showSnackbar("NGO approved! They can now log in and accept donations.");
            } else {
                await rejectNGO(id);
                showSnackbar("Application rejected", "info");
            }
            setNgos(ngos.filter(n => n.id !== id));
            setViewDialogOpen(false);
        } catch (error) {
            showSnackbar("Action failed", "error");
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>NGO Approval System</Typography>

            <Grid container spacing={3}>
                {loading ? (
                    [1, 2, 3, 4].map((i) => (
                        <Grid item xs={12} md={6} key={i}>
                            <Card sx={{ borderRadius: 3, p: 3 }}>
                                <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                                    <Skeleton variant="rectangular" width={48} height={48} sx={{ borderRadius: 2 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Skeleton width="60%" />
                                        <Skeleton width="40%" />
                                    </Box>
                                </Stack>
                                <Skeleton height={20} sx={{ mb: 1 }} />
                                <Skeleton height={20} sx={{ mb: 2 }} />
                                <Stack direction="row" spacing={2}>
                                    <Skeleton variant="rectangular" height={36} width="100%" />
                                    <Skeleton variant="rectangular" height={36} width="100%" />
                                </Stack>
                            </Card>
                        </Grid>
                    ))
                ) : ngos.length > 0 ? ngos.map((ngo) => (
                    <Grid item xs={12} md={6} key={ngo.id}>
                        <Card sx={{ borderRadius: 3, border: '1px solid #e0e0e0', boxShadow: 'none' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                                    <Box sx={{ bgcolor: 'secondary.light', color: 'secondary.main', p: 1.5, borderRadius: 2 }}>
                                        <NGOIcon />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">{ngo.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">Verification Required</Typography>
                                    </Box>
                                </Stack>

                                <Stack spacing={1} sx={{ mb: 3 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <LocIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">{ngo.address || "No address provided"}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">{ngo.email}</Typography>
                                    </Box>
                                </Stack>

                                <Stack direction="row" spacing={2}>
                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        disabled={actionLoading !== null}
                                        onClick={() => { setSelectedNGO(ngo); setViewDialogOpen(true); }}
                                    >
                                        Verify Details
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        fullWidth
                                        startIcon={<VerifyIcon />}
                                        disabled={actionLoading === ngo.id}
                                        onClick={() => handleAction(ngo.id, 'approve')}
                                    >
                                        {actionLoading === ngo.id ? 'Approving…' : 'Approve'}
                                    </Button>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                )) : (
                    <Grid item xs={12}>
                        <Box sx={{ textAlign: 'center', py: 10 }}>
                            <VerifyIcon sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">No pending verification requests.</Typography>
                        </Box>
                    </Grid>
                )}
            </Grid>

            {/* Detailed View Dialog */}
            <Dialog
                open={viewDialogOpen}
                onClose={() => setViewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                {selectedNGO && (
                    <>
                        <DialogTitle sx={{ fontWeight: 'bold' }}>Verify Organization Details</DialogTitle>
                        <DialogContent dividers>
                            <List>
                                <ListItem>
                                    <ListItemIcon><EmailIcon /></ListItemIcon>
                                    <ListItemText primary="Contact Email" secondary={selectedNGO.email} />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><PhoneIcon /></ListItemIcon>
                                    <ListItemText primary="Phone" secondary={selectedNGO.phone || selectedNGO.regId || 'N/A'} />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><LocIcon /></ListItemIcon>
                                    <ListItemText primary="Address" secondary={selectedNGO.address || 'Not provided'} />
                                </ListItem>
                            </List>
                            {(selectedNGO.documents && selectedNGO.documents.length > 0) && (
                                <>
                                    <Divider sx={{ my: 1 }} />
                                    <Typography variant="subtitle2" sx={{ px: 2, mb: 1, color: 'text.secondary' }}>Submitted Documents</Typography>
                                    <List sx={{ px: 1 }}>
                                        {selectedNGO.documents.map((doc, i) => (
                                            <ListItem key={i} sx={{ bgcolor: '#f5f5f5', borderRadius: 2, mb: 1 }}>
                                                <ListItemIcon><DocIcon /></ListItemIcon>
                                                <ListItemText primary={typeof doc === 'string' ? doc : doc.name || 'Document'} />
                                                <Button size="small">View</Button>
                                            </ListItem>
                                        ))}
                                    </List>
                                </>
                            )}
                            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                <Button
                                    variant="contained"
                                    color="error"
                                    fullWidth
                                    disabled={actionLoading === selectedNGO.id}
                                    startIcon={<RejectIcon />}
                                    onClick={() => handleAction(selectedNGO.id, 'reject')}
                                >
                                    Reject
                                </Button>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    fullWidth
                                    disabled={actionLoading === selectedNGO.id}
                                    startIcon={<VerifyIcon />}
                                    onClick={() => handleAction(selectedNGO.id, 'approve')}
                                >
                                    {actionLoading === selectedNGO.id ? 'Approving…' : 'Approve NGO'}
                                </Button>
                            </Box>
                        </DialogContent>
                    </>
                )}
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default NGOApproval;

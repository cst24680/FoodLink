import React, { useEffect, useState, useCallback } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    Skeleton,
    Snackbar,
    Alert,
    Chip,
    alpha,
    useTheme,
} from '@mui/material';
import {
    Assessment as ReportIcon,
    PictureAsPdf as PdfIcon,
    Refresh as RefreshIcon,
    CheckCircle as DeliveredIcon,
    LocalShipping as PickedIcon,
    Cancel as CancelledIcon,
    ThumbUp as AcceptedIcon,
    Star as PointsIcon,
} from '@mui/icons-material';
import { getVolunteerReports } from '../services/volunteerService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const defaultFrom = new Date();
defaultFrom.setMonth(defaultFrom.getMonth() - 3);
const defaultTo = new Date();

const statCards = [
    { key: 'total', label: 'Total tasks', color: '#1976d2' },
    { key: 'accepted', label: 'Accepted', color: '#ed6c02', icon: AcceptedIcon },
    { key: 'picked', label: 'Picked up', color: '#9c27b0', icon: PickedIcon },
    { key: 'delivered', label: 'Delivered', color: '#2e7d32', icon: DeliveredIcon },
    { key: 'cancelled', label: 'Cancelled', color: '#d32f2f', icon: CancelledIcon },
    { key: 'totalPoints', label: 'Points earned', color: '#f9a825', icon: PointsIcon },
];

const statusColor = {
    posted: 'default',
    accepted: 'warning',
    picked: 'secondary',
    delivered: 'success',
    cancelled: 'error',
    expired: 'default',
};

const VolunteerReports = () => {
    const theme = useTheme();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [from, setFrom] = useState(defaultFrom.toISOString().slice(0, 10));
    const [to, setTo] = useState(defaultTo.toISOString().slice(0, 10));
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const result = await getVolunteerReports(from, to);
            setData(result);
        } catch (err) {
            setSnackbar({ open: true, message: err?.message || 'Failed to load reports.', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [from, to]);

    useEffect(() => {
        fetchReports();
    }, []);

    const handleDownloadPdf = () => {
        if (!data) return;
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Volunteer Delivery Report', 14, 20);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Date range: ${from} to ${to}`, 14, 28);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 34);

        doc.setDrawColor(200);
        doc.line(14, 37, pageWidth - 14, 37);

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Summary', 14, 44);

        const summaryData = statCards.map((s) => [s.label, String(data.summary?.[s.key] ?? 0)]);
        autoTable(doc, {
            startY: 48,
            head: [['Metric', 'Count']],
            body: summaryData,
            theme: 'grid',
            headStyles: { fillColor: [46, 125, 50], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 10, cellPadding: 4 },
            columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'center' } },
            margin: { left: 14, right: 14 },
        });

        const afterSummaryY = doc.lastAutoTable.finalY + 12;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Delivery Details', 14, afterSummaryY);

        const rows = (data.donations || []).map((d) => [
            String(d.id),
            d.food_type,
            d.quantity,
            d.donor_name || '—',
            d.receiver_name || '—',
            d.pickup_location ? (d.pickup_location.length > 25 ? d.pickup_location.slice(0, 25) + '…' : d.pickup_location) : '—',
            d.status,
            new Date(d.created_at).toLocaleDateString(),
        ]);

        autoTable(doc, {
            startY: afterSummaryY + 4,
            head: [['ID', 'Type', 'Qty', 'Donor', 'Receiver', 'Pickup', 'Status', 'Date']],
            body: rows,
            theme: 'striped',
            headStyles: { fillColor: [46, 125, 50], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3 },
            columnStyles: { 0: { cellWidth: 12 }, 6: { fontStyle: 'bold' } },
            margin: { left: 14, right: 14 },
        });

        doc.save(`volunteer-report-${from}-to-${to}.pdf`);
        setSnackbar({ open: true, message: 'PDF downloaded.', severity: 'success' });
    };

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', pb: 6 }}>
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
                        <ReportIcon />
                    </Box>
                    <Typography variant="h4" fontWeight="800" sx={{ letterSpacing: '-0.02em' }}>
                        Reports
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520, pl: 6.5 }}>
                    View your delivery history, earned points, and download a full report as PDF.
                </Typography>
            </Box>

            {/* Filters */}
            <Paper
                sx={{
                    mb: 3,
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: alpha('#000', 0.08),
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
            >
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2 }}>
                    <TextField
                        type="date"
                        label="From"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size="small"
                        sx={{ width: 170 }}
                    />
                    <TextField
                        type="date"
                        label="To"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        size="small"
                        sx={{ width: 170 }}
                    />
                    <Button
                        variant="contained"
                        onClick={fetchReports}
                        disabled={loading}
                        startIcon={<RefreshIcon />}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                    >
                        Apply
                    </Button>
                    <Button
                        variant="outlined"
                        onClick={handleDownloadPdf}
                        disabled={loading || !data}
                        startIcon={<PdfIcon />}
                        color="error"
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, ml: 'auto' }}
                    >
                        Download PDF
                    </Button>
                </Box>
            </Paper>

            {/* Summary stat cards */}
            {loading ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(3,1fr)', md: 'repeat(6,1fr)' }, gap: 2, mb: 3 }}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Skeleton key={i} variant="rectangular" height={90} sx={{ borderRadius: 2 }} />
                    ))}
                </Box>
            ) : data?.summary ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(3,1fr)', md: 'repeat(6,1fr)' }, gap: 2, mb: 3 }}>
                    {statCards.map((s) => (
                        <Paper
                            key={s.key}
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: alpha(s.color, 0.2),
                                boxShadow: 'none',
                                textAlign: 'center',
                            }}
                        >
                            <Typography variant="h4" fontWeight="800" sx={{ color: s.color }}>
                                {data.summary[s.key] ?? 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontWeight="600">
                                {s.label}
                            </Typography>
                        </Paper>
                    ))}
                </Box>
            ) : null}

            {/* Donation/delivery table */}
            <Paper
                sx={{
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: alpha('#000', 0.08),
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    overflow: 'hidden',
                }}
            >
                <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: alpha('#000', 0.08) }}>
                    <Typography variant="h6" fontWeight="700">
                        Delivery details
                    </Typography>
                </Box>

                {loading ? (
                    <Box sx={{ p: 3 }}>
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} height={40} sx={{ mb: 1 }} />
                        ))}
                    </Box>
                ) : !data?.donations?.length ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                        <Typography color="text.secondary">No deliveries found for this date range.</Typography>
                    </Box>
                ) : (
                    <Box sx={{ overflowX: 'auto' }}>
                        <Box
                            component="table"
                            sx={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                '& th, & td': {
                                    px: 2,
                                    py: 1.5,
                                    textAlign: 'left',
                                    fontSize: '0.875rem',
                                    borderBottom: '1px solid',
                                    borderColor: alpha('#000', 0.06),
                                },
                                '& th': {
                                    fontWeight: 700,
                                    color: 'text.secondary',
                                    bgcolor: alpha('#000', 0.02),
                                    whiteSpace: 'nowrap',
                                },
                                '& tr:hover td': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.03),
                                },
                            }}
                        >
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Food type</th>
                                    <th>Quantity</th>
                                    <th>Donor</th>
                                    <th>Receiver</th>
                                    <th>Pickup</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.donations.map((d) => (
                                    <tr key={d.id}>
                                        <td>{d.id}</td>
                                        <td>{d.food_type}</td>
                                        <td>{d.quantity}</td>
                                        <td>{d.donor_name || '—'}</td>
                                        <td>{d.receiver_name || '—'}</td>
                                        <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {d.pickup_location || '—'}
                                        </td>
                                        <td>
                                            <Chip
                                                label={d.status}
                                                color={statusColor[d.status] || 'default'}
                                                size="small"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap' }}>
                                            {new Date(d.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Box>
                    </Box>
                )}
            </Paper>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default VolunteerReports;

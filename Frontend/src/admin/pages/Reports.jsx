import React, { useEffect, useState, useCallback } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    Skeleton,
    Chip,
    Tabs,
    Tab,
    Autocomplete,
    Snackbar,
    Alert,
    alpha,
    useTheme,
} from '@mui/material';
import {
    GetApp as ExportIcon,
    Assessment as ReportIcon,
    PictureAsPdf as PdfIcon,
    Refresh as RefreshIcon,
    Person as PersonIcon,
    Public as OverviewIcon,
} from '@mui/icons-material';
import AnalyticsChart from '../components/AnalyticsChart';
import { getReports, exportReportsExcel, getAllUsers, getIndividualReport } from '../services/adminService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const defaultFrom = new Date();
defaultFrom.setMonth(defaultFrom.getMonth() - 3);
const defaultTo = new Date();

const statusColor = {
    posted: 'default',
    accepted: 'warning',
    picked: 'secondary',
    delivered: 'success',
    cancelled: 'error',
    expired: 'default',
};

const Reports = () => {
    const theme = useTheme();
    const [tab, setTab] = useState(0);

    // Overview state
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [from, setFrom] = useState(defaultFrom.toISOString().slice(0, 10));
    const [to, setTo] = useState(defaultTo.toISOString().slice(0, 10));
    const [exporting, setExporting] = useState(false);

    // Individual state
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [indFrom, setIndFrom] = useState(defaultFrom.toISOString().slice(0, 10));
    const [indTo, setIndTo] = useState(defaultTo.toISOString().slice(0, 10));
    const [indData, setIndData] = useState(null);
    const [indLoading, setIndLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getReports(from, to);
            setReportData(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [from, to]);

    useEffect(() => {
        fetchReports();
    }, []);

    useEffect(() => {
        if (tab === 1 && users.length === 0) {
            getAllUsers().then(setUsers).catch(console.error);
        }
    }, [tab]);

    const handleExportExcel = async () => {
        setExporting(true);
        try {
            await exportReportsExcel();
        } catch (e) {
            console.error(e);
        } finally {
            setExporting(false);
        }
    };

    const fetchIndividualReport = async () => {
        if (!selectedUser) {
            setSnackbar({ open: true, message: 'Select a user first.', severity: 'warning' });
            return;
        }
        setIndLoading(true);
        try {
            const data = await getIndividualReport(selectedUser.id, indFrom, indTo);
            setIndData(data);
        } catch (e) {
            setSnackbar({ open: true, message: e?.message || 'Failed to load report.', severity: 'error' });
        } finally {
            setIndLoading(false);
        }
    };

    const handleDownloadIndividualPdf = () => {
        if (!indData) return;
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const u = indData.user;
        const s = indData.summary;

        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text(`Individual Report — ${u.name}`, 14, 20);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Role: ${u.role}  |  Email: ${u.email}  |  Phone: ${u.phone || '—'}`, 14, 28);
        doc.text(`Date range: ${indFrom} to ${indTo}  |  Generated: ${new Date().toLocaleString()}`, 14, 34);

        doc.setDrawColor(200);
        doc.line(14, 37, pageWidth - 14, 37);

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Summary', 14, 44);

        const summaryRows = [
            ['Total', String(s.total)],
            ['Posted', String(s.posted)],
            ['Accepted', String(s.accepted)],
            ['Picked up', String(s.picked)],
            ['Delivered', String(s.delivered)],
            ['Cancelled', String(s.cancelled)],
            ['Expired', String(s.expired)],
        ].filter((row) => {
            if (u.role === 'volunteer') {
                return !['Posted', 'Cancelled', 'Expired'].includes(row[0]);
            }
            if (u.role === 'receiver') {
                return row[0] !== 'Posted';
            }
            return true;
        });

        if (u.role === 'volunteer') summaryRows.push(['Points earned', String(s.totalPoints)]);

        autoTable(doc, {
            startY: 48,
            head: [['Metric', 'Count']],
            body: summaryRows,
            theme: 'grid',
            headStyles: { fillColor: [46, 125, 50], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 10, cellPadding: 4 },
            columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'center' } },
            margin: { left: 14, right: 14 },
        });

        const afterY = doc.lastAutoTable.finalY + 12;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Donation Details', 14, afterY);

        const rows = (indData.donations || []).map((d) => [
            String(d.id),
            d.food_type,
            d.quantity,
            d.donor_name || '—',
            d.receiver_name || '—',
            d.volunteer_name || '—',
            d.status,
            new Date(d.created_at).toLocaleDateString(),
        ]);
        autoTable(doc, {
            startY: afterY + 4,
            head: [['ID', 'Type', 'Qty', 'Donor', 'Receiver', 'Volunteer', 'Status', 'Date']],
            body: rows,
            theme: 'striped',
            headStyles: { fillColor: [46, 125, 50], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3 },
            columnStyles: { 0: { cellWidth: 12 }, 6: { fontStyle: 'bold' } },
            margin: { left: 14, right: 14 },
        });

        doc.save(`report-${u.role}-${u.name.replace(/\s+/g, '_')}-${indFrom}-to-${indTo}.pdf`);
        setSnackbar({ open: true, message: 'PDF downloaded.', severity: 'success' });
    };

    const userOptions = users.filter((u) => ['donor', 'receiver', 'volunteer'].includes(u.role));

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', pb: 6 }}>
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
                        Reports & Analytics
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520, pl: 6.5 }}>
                    View overall platform reports or generate individual reports per donor, receiver, or volunteer.
                </Typography>
            </Box>

            {/* Tabs */}
            <Paper
                sx={{
                    mb: 3,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: alpha('#000', 0.08),
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
            >
                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    sx={{ px: 2, pt: 1 }}
                    indicatorColor="primary"
                    textColor="primary"
                >
                    <Tab icon={<OverviewIcon />} iconPosition="start" label="Overview" sx={{ textTransform: 'none', fontWeight: 600 }} />
                    <Tab icon={<PersonIcon />} iconPosition="start" label="Individual Report" sx={{ textTransform: 'none', fontWeight: 600 }} />
                </Tabs>
            </Paper>

            {/* ===================== TAB 0: Overview ===================== */}
            {tab === 0 && (
                <>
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
                            <TextField type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} InputLabelProps={{ shrink: true }} size="small" sx={{ width: 170 }} disabled={loading} />
                            <TextField type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} InputLabelProps={{ shrink: true }} size="small" sx={{ width: 170 }} disabled={loading} />
                            <Button variant="contained" onClick={fetchReports} disabled={loading} startIcon={<RefreshIcon />} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
                                Apply
                            </Button>
                            
                        </Box>
                    </Paper>

                    {/* Summary cards */}
                    {loading ? (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
                            {[1, 2, 3].map((i) => <Skeleton key={i} variant="rectangular" height={110} sx={{ borderRadius: 2 }} />)}
                        </Box>
                    ) : (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
                            {Object.entries(reportData?.summary || {}).map(([key, value]) => (
                                <Paper key={key} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: alpha('#000', 0.08), boxShadow: 'none' }}>
                                    <Typography variant="overline" color="text.secondary" fontWeight="600">
                                        {key.replace(/([A-Z])/g, ' $1')}
                                    </Typography>
                                    <Typography variant="h3" fontWeight="800" color="primary.main">{value}</Typography>
                                </Paper>
                            ))}
                        </Box>
                    )}

                    {/* Chart */}
                    {loading ? (
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
                    ) : (
                        <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: alpha('#000', 0.08), boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                            <Typography variant="h6" fontWeight="700" gutterBottom>Donation Growth Trend</Typography>
                            <Box sx={{ height: 380, mt: 2 }}>
                                <AnalyticsChart title="" type="area" data={reportData?.trends || []} dataKey1="value" dataKey2="value" xKey="date" />
                            </Box>
                        </Paper>
                    )}
                </>
            )}

            {/* ===================== TAB 1: Individual ===================== */}
            {tab === 1 && (
                <>
                    {/* User picker + date range */}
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
                            <Autocomplete
                                options={userOptions}
                                getOptionLabel={(u) => `${u.name} (${u.role}) — ${u.email}`}
                                value={selectedUser}
                                onChange={(_, v) => { setSelectedUser(v); setIndData(null); }}
                                renderInput={(params) => <TextField {...params} label="Select user" size="small" />}
                                sx={{ minWidth: 320, flex: 1 }}
                                isOptionEqualToValue={(opt, val) => opt.id === val.id}
                            />
                            <TextField type="date" label="From" value={indFrom} onChange={(e) => setIndFrom(e.target.value)} InputLabelProps={{ shrink: true }} size="small" sx={{ width: 160 }} />
                            <TextField type="date" label="To" value={indTo} onChange={(e) => setIndTo(e.target.value)} InputLabelProps={{ shrink: true }} size="small" sx={{ width: 160 }} />
                            <Button variant="contained" onClick={fetchIndividualReport} disabled={indLoading || !selectedUser} startIcon={<RefreshIcon />} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
                                Generate
                            </Button>
                            <Button variant="outlined" color="error" startIcon={<PdfIcon />} disabled={!indData} onClick={handleDownloadIndividualPdf} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
                                Download PDF
                            </Button>
                        </Box>
                    </Paper>

                    {indLoading && (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(4,1fr)' }, gap: 2, mb: 3 }}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Skeleton key={i} variant="rectangular" height={80} sx={{ borderRadius: 2 }} />)}
                        </Box>
                    )}

                    {indData && !indLoading && (
                        <>
                            {/* User info */}
                            <Paper sx={{ mb: 3, p: 2.5, borderRadius: 2, border: '1px solid', borderColor: alpha('#000', 0.08), boxShadow: 'none' }}>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}><PersonIcon /></Box>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="h6" fontWeight="700">{indData.user.name}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {indData.user.role.charAt(0).toUpperCase() + indData.user.role.slice(1)} — {indData.user.email} — {indData.user.phone || 'No phone'}
                                        </Typography>
                                    </Box>
                                    <Chip label={indData.user.is_active ? 'Active' : 'Inactive'} color={indData.user.is_active ? 'success' : 'default'} size="small" sx={{ fontWeight: 600 }} />
                                </Box>
                            </Paper>

                            {/* Summary cards */}
                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(4,1fr)' }, gap: 2, mb: 3 }}>
                                {[
                                    { label: 'Total', value: indData.summary.total, color: '#1976d2' },
                                    { label: 'Delivered', value: indData.summary.delivered, color: '#2e7d32' },
                                    { label: 'Accepted', value: indData.summary.accepted, color: '#ed6c02' },
                                    { label: 'Picked', value: indData.summary.picked, color: '#9c27b0' },
                                    { label: 'Posted', value: indData.summary.posted, color: '#0288d1' },
                                    { label: 'Cancelled', value: indData.summary.cancelled, color: '#d32f2f' },
                                    { label: 'Expired', value: indData.summary.expired, color: '#757575' },
                                ]
                                    .filter((s) => {
                                        if (indData.user.role === 'volunteer') {
                                            return !['Posted', 'Cancelled', 'Expired'].includes(s.label);
                                        }
                                        if (indData.user.role === 'receiver') {
                                            return s.label !== 'Posted';
                                        }
                                        return true;
                                    })
                                    .concat(indData.user.role === 'volunteer' ? [{ label: 'Points', value: indData.summary.totalPoints, color: '#f9a825' }] : [])
                                    .map((s) => (
                                        <Paper key={s.label} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: alpha(s.color, 0.2), boxShadow: 'none', textAlign: 'center' }}>
                                            <Typography variant="h4" fontWeight="800" sx={{ color: s.color }}>{s.value}</Typography>
                                            <Typography variant="body2" color="text.secondary" fontWeight="600">{s.label}</Typography>
                                        </Paper>
                                    ))}
                            </Box>

                            {/* Donation table */}
                            <Paper sx={{ borderRadius: 2, border: '1px solid', borderColor: alpha('#000', 0.08), boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                                <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: alpha('#000', 0.08) }}>
                                    <Typography variant="h6" fontWeight="700">Donation details</Typography>
                                </Box>
                                {indData.donations.length === 0 ? (
                                    <Box sx={{ py: 6, textAlign: 'center' }}>
                                        <Typography color="text.secondary">No donations found for this user in the given date range.</Typography>
                                    </Box>
                                ) : (
                                    <Box sx={{ overflowX: 'auto' }}>
                                        <Box
                                            component="table"
                                            sx={{
                                                width: '100%',
                                                borderCollapse: 'collapse',
                                                '& th, & td': { px: 2, py: 1.5, textAlign: 'left', fontSize: '0.875rem', borderBottom: '1px solid', borderColor: alpha('#000', 0.06) },
                                                '& th': { fontWeight: 700, color: 'text.secondary', bgcolor: alpha('#000', 0.02), whiteSpace: 'nowrap' },
                                                '& tr:hover td': { bgcolor: alpha(theme.palette.primary.main, 0.03) },
                                            }}
                                        >
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Food type</th>
                                                    <th>Quantity</th>
                                                    <th>Donor</th>
                                                    <th>Receiver</th>
                                                    <th>Volunteer</th>
                                                    <th>Pickup</th>
                                                    <th>Status</th>
                                                    <th>Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {indData.donations.map((d) => (
                                                    <tr key={d.id}>
                                                        <td>{d.id}</td>
                                                        <td>{d.food_type}</td>
                                                        <td>{d.quantity}</td>
                                                        <td>{d.donor_name || '—'}</td>
                                                        <td>{d.receiver_name || '—'}</td>
                                                        <td>{d.volunteer_name || '—'}</td>
                                                        <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.pickup_location || '—'}</td>
                                                        <td><Chip label={d.status} color={statusColor[d.status] || 'default'} size="small" sx={{ fontWeight: 600 }} /></td>
                                                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(d.created_at).toLocaleDateString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Box>
                                    </Box>
                                )}
                            </Paper>
                        </>
                    )}

                    {!indData && !indLoading && (
                        <Paper sx={{ py: 8, textAlign: 'center', borderRadius: 2, border: '1px dashed', borderColor: alpha(theme.palette.primary.main, 0.3), bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                            <PersonIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1.5 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>Select a user and click Generate</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
                                Pick any donor, receiver, or volunteer from the dropdown above to view their individual donation report with summary and full details.
                            </Typography>
                        </Paper>
                    )}
                </>
            )}

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default Reports;

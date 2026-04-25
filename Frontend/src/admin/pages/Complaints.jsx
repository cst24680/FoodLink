import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    Stack,
    Tabs,
    Tab,
    Chip,
    Snackbar,
    Alert,
    Skeleton,
} from '@mui/material';
import {
    ErrorOutline as IssueIcon,
    CheckCircle as ResolveIcon,
} from '@mui/icons-material';
import DataTable from '../components/DataTable';
import StatusChip from '../components/StatusChip';
import { getComplaints, resolveComplaint } from '../services/adminService';

const ROLE_LABELS = { donor: 'Donor', receiver: 'Receiver', volunteer: 'Volunteer', admin: 'Admin' };
const ROLE_COLORS = { donor: 'primary', receiver: 'info', volunteer: 'secondary', admin: 'default' };

const Complaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'donor' | 'receiver' | 'volunteer'

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const data = await getComplaints();
            setComplaints(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
            setSnackbar({ open: true, message: error?.message || 'Failed to load complaints', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const filteredComplaints =
        roleFilter === 'all'
            ? complaints
            : complaints.filter((c) => (c.user_role || '').toLowerCase() === roleFilter);

    const handleResolve = async (id) => {
        try {
            await resolveComplaint(id);
            setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Resolved' } : c)));
            setSnackbar({ open: true, message: 'Complaint marked as resolved.', severity: 'success' });
        } catch (error) {
            console.error(error);
            setSnackbar({ open: true, message: error?.message || 'Failed to resolve', severity: 'error' });
        }
    };

    const columns = [
        {
            id: 'id',
            label: 'ID',
            render: (row) => (
                <Typography variant="caption" fontWeight="bold">
                    #{row.id}
                </Typography>
            ),
        },
        {
            id: 'raised_by',
            label: 'Raised by',
            render: (row) => (
                <Box>
                    <Typography variant="body2" fontWeight="600">
                        {row.user_name || '—'}
                    </Typography>
                    <Chip
                        size="small"
                        label={ROLE_LABELS[(row.user_role || '').toLowerCase()] || row.user_role || '—'}
                        color={ROLE_COLORS[(row.user_role || '').toLowerCase()] || 'default'}
                        variant="outlined"
                        sx={{ mt: 0.5, fontWeight: 600, textTransform: 'capitalize' }}
                    />
                </Box>
            ),
        },
        { id: 'subject', label: 'Subject', render: (row) => <Typography variant="body2" fontWeight={500}>{row.subject || '—'}</Typography> },
        {
            id: 'description',
            label: 'Description',
            render: (row) => (
                <Typography variant="body2" sx={{ maxWidth: 360 }} noWrap title={row.description}>
                    {row.description || '—'}
                </Typography>
            ),
        },
        {
            id: 'created_at',
            label: 'Date',
            render: (row) => (row.created_at ? new Date(row.created_at).toLocaleString() : '—'),
        },
        {
            id: 'status',
            label: 'Status',
            render: (row) => <StatusChip status={row.status} />,
        },
        {
            id: 'actions',
            label: 'Action',
            align: 'right',
                render: (row) =>
                    (row.status === 'pending' || row.status === 'in-progress' || (row.status && row.status.toLowerCase()) === 'open') ? (
                    <Button
                        size="small"
                        variant="contained"
                        color="success"
                        startIcon={<ResolveIcon />}
                        onClick={() => handleResolve(row.id)}
                    >
                        Resolve
                    </Button>
                ) : (
                    <Typography variant="caption" color="success.main" fontWeight="bold">
                        Resolved
                    </Typography>
                ),
        },
    ];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                Complaint Management
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                All complaints received from Donors, Receivers, and Volunteers
            </Typography>

            <Paper elevation={0} sx={{ mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                <Tabs
                    value={roleFilter}
                    onChange={(_, v) => setRoleFilter(v)}
                    sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'grey.50' }}
                >
                    <Tab label={`All (${complaints.length})`} value="all" />
                    <Tab label={`Donor (${complaints.filter((c) => (c.user_role || '').toLowerCase() === 'donor').length})`} value="donor" />
                    <Tab label={`Receiver (${complaints.filter((c) => (c.user_role || '').toLowerCase() === 'receiver').length})`} value="receiver" />
                    <Tab label={`Volunteer (${complaints.filter((c) => (c.user_role || '').toLowerCase() === 'volunteer').length})`} value="volunteer" />
                </Tabs>
            </Paper>

            <DataTable
                columns={columns}
                data={filteredComplaints}
                loading={loading}
                totalItems={filteredComplaints.length}
            />

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Complaints;

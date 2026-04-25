import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Select, MenuItem, FormControl, Snackbar, Alert } from '@mui/material';
import DataTable from '../components/DataTable';
import StatusChip from '../components/StatusChip';
import FilterPanel from '../components/FilterPanel';
import { getAllDonations, getVolunteers, assignVolunteerToDonation } from '../services/adminService';

const DonationMonitoring = () => {
    const [donations, setDonations] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ search: '', status: 'all' });
    const [assignSelection, setAssignSelection] = useState({});
    const [assigningId, setAssigningId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const fetchDonations = async () => {
        try {
            const data = await getAllDonations();
            setDonations(data);
        } catch (error) {
            console.error(error);
            setSnackbar({ open: true, message: 'Failed to load donations', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchDonations();
    }, []);

    useEffect(() => {
        const loadVolunteers = async () => {
            try {
                const data = await getVolunteers();
                setVolunteers(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error(error);
            }
        };
        loadVolunteers();
    }, []);

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setFilters({ search: '', status: 'all' });
    };

    const canAssignVolunteer = (row) => {
        const s = (row.status || '').toLowerCase();
        return s === 'accepted' || s === 'posted';
    };

    const handleAssignVolunteer = async (donationId) => {
        const volunteerId = assignSelection[donationId];
        if (!volunteerId) {
            setSnackbar({ open: true, message: 'Select a volunteer first', severity: 'warning' });
            return;
        }
        setAssigningId(donationId);
        try {
            await assignVolunteerToDonation(donationId, volunteerId);
            setSnackbar({ open: true, message: 'Volunteer assigned successfully', severity: 'success' });
            setAssignSelection(prev => ({ ...prev, [donationId]: '' }));
            await fetchDonations();
        } catch (error) {
            const msg = error?.message || error?.error || 'Failed to assign volunteer';
            setSnackbar({ open: true, message: msg, severity: 'error' });
        } finally {
            setAssigningId(null);
        }
    };

    const filteredData = donations.filter(d => {
        const searchLower = (filters.search || '').toLowerCase();
        const searchMatch = !searchLower ||
            d.donor?.toLowerCase().includes(searchLower) ||
            d.receiver?.toLowerCase().includes(searchLower) ||
            (d.food_type || d.foodType)?.toLowerCase().includes(searchLower);
        const statusMatch = filters.status === 'all' || (d.status || '').toLowerCase() === filters.status;
        return searchMatch && statusMatch;
    });

    const columns = [
        { id: 'id', label: 'ID', render: (row) => <Typography variant="caption" fontWeight="bold">{row.id}</Typography> },
        { id: 'donor', label: 'Donor Entity', render: (row) => <Typography variant="body2">{row.donor || '—'}</Typography> },
        { id: 'receiver', label: 'Receiver (NGO)', render: (row) => <Typography variant="body2">{row.receiver || '—'}</Typography> },
        {
            id: 'food_type',
            label: 'Type',
            render: (row) => <Typography variant="body2">{row.food_type || row.foodType || '—'}</Typography>
        },
        { id: 'quantity', label: 'Qty', render: (row) => <Typography variant="body2">{row.quantity || '—'}</Typography> },
        {
            id: 'created_at',
            label: 'Date',
            render: (row) => (
                <Typography variant="body2">
                    {(row.created_at || row.createdAt) ? new Date(row.created_at || row.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                </Typography>
            )
        },
        { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.status} /> },
        {
            id: 'volunteer',
            label: 'Volunteer',
            render: (row) => (
                <Typography variant="body2">{row.volunteer || '—'}</Typography>
            )
        },
        {
            id: 'assign',
            label: 'Assign',
            render: (row) => {
                const canAssign = canAssignVolunteer(row);
                const alreadyAssigned = !!(row.volunteer || row.volunteer_id);
                const showAssignControls = canAssign && !alreadyAssigned;
                const selected = assignSelection[row.id] || '';
                const assigning = assigningId === row.id;
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {showAssignControls ? (
                            <>
                                <FormControl size="small" sx={{ minWidth: 140 }}>
                                    <Select
                                        value={selected}
                                        displayEmpty
                                        onChange={(e) => setAssignSelection(prev => ({ ...prev, [row.id]: e.target.value }))}
                                        disabled={assigning}
                                    >
                                        <MenuItem value="">Select volunteer</MenuItem>
                                        {volunteers.map((v) => (
                                            <MenuItem key={v.id} value={v.id}>{v.name || v.email || `User ${v.id}`}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleAssignVolunteer(row.id)}
                                    disabled={!selected || assigning}
                                >
                                    {assigning ? 'Assigning…' : 'Assign'}
                                </Button>
                            </>
                        ) : (
                            <Typography variant="body2" color="text.secondary">—</Typography>
                        )}
                    </Box>
                );
            }
        }
    ];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>Donation Monitoring</Typography>

            <FilterPanel
                searchPlaceholder="Search donations, donors or receivers..."
                filters={[
                    {
                        name: 'status',
                        label: 'Status',
                        value: filters.status,
                        options: [
                            { value: 'accepted', label: 'Accepted' },
                            { value: 'posted', label: 'Posted' },
                            { value: 'picked', label: 'Picked' },
                            { value: 'delivered', label: 'Delivered' },
                            { value: 'expired', label: 'Expired' },
                            { value: 'rejected', label: 'Rejected' },
                            { value: 'cancelled', label: 'Cancelled' },
                        ],
                    },
                ]}
                onFilterChange={handleFilterChange}
                onReset={handleReset}
            />

            <DataTable
                columns={columns}
                data={filteredData}
                loading={loading}
                totalItems={filteredData.length}
            />

            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default DonationMonitoring;

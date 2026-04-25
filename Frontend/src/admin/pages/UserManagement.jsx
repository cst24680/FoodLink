import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Tooltip,
    Snackbar,
    Alert,
    Menu,
    ListItemIcon,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Grid,
    MenuItem
} from '@mui/material';
import {
    MoreVert as MoreIcon,
    Block as BlockIcon,
    Delete as DeleteIcon,
    CheckCircle as ActiveIcon,
    Visibility as ViewIcon,
    Edit as EditIcon
} from '@mui/icons-material';
import DataTable from '../components/DataTable';
import StatusChip from '../components/StatusChip';
import FilterPanel from '../components/FilterPanel';
import ConfirmDialog from '../components/ConfirmDialog';
import { getUsersByRole, updateUserStatus, deleteUser } from '../../services/adminService';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0 });

    // UI State
    const [filters, setFilters] = useState({ search: '', role: 'all', status: 'all' });
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [confirm, setConfirm] = useState({ open: false, type: '', title: '', desc: '' });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchUsers();
    }, [filters.role]); // Refetch when role filter changes

    const fetchUsers = async () => {
        setLoading(true);
        try {
            let data = [];
            if (filters.role === 'all') {
                const [donors, receivers, volunteers] = await Promise.all([
                    getUsersByRole('donor'),
                    getUsersByRole('receiver'),
                    getUsersByRole('volunteer')
                ]);
                const approvedVolunteers = volunteers.filter(v => v.is_active === 1 || v.is_active === true);
                data = [...donors, ...receivers, ...approvedVolunteers];
            } else {
                const response = await getUsersByRole(filters.role);
                if (filters.role === 'volunteer') {
                    data = response.filter(v => v.is_active === 1 || v.is_active === true);
                } else {
                    data = response;
                }
            }
            setUsers(data);
            setStats({ total: data.length });
        } catch (error) {
            console.error(error);
            showSnackbar("Failed to fetch users", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleResetFilters = () => {
        setFilters({ search: '', role: 'all', status: 'all' });
    };

    const handleOpenMenu = (event, user) => {
        setAnchorEl(event.currentTarget);
        setSelectedUser(user);
    };

    const handleCloseMenu = () => {
        setAnchorEl(null);
        // Do not clear selectedUser here as it's needed for the follow-up dialogs (Edit/Confirm)
    };

    const showSnackbar = (message, severity = "success") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleActionClick = (type) => {

        const config = {
            block: { title: "Block User", desc: `Are you sure you want to block ${selectedUser.name}? They will lose platform access.` },
            unblock: { title: "Active User", desc: `Restore access for ${selectedUser.name}?` },
            delete: { title: "Delete User", desc: `Permanently delete ${selectedUser.name}? This action cannot be undone.`, severity: 'error' }
        };

        setConfirm({
            open: true,
            type,
            title: config[type].title,
            desc: config[type].desc,
            severity: config[type].severity || 'info'
        });
        handleCloseMenu();
    };

    const handleConfirmAction = async () => {
        const { type } = confirm;
        setConfirm({ ...confirm, open: false });

        try {
            if (type === 'delete') {
                await deleteUser(selectedUser.id);
                setUsers(users.filter(u => u.id !== selectedUser.id));
                showSnackbar("User deleted successfully");
            } else {
                // Backend expects is_active (1 = Active, 0 = Inactive/Blocked)
                const newStatus = type === 'unblock' ? 1 : 0;
                await updateUserStatus(selectedUser.id, newStatus);
                setUsers(users.map(u => u.id === selectedUser.id ? { ...u, is_active: newStatus } : u));
                showSnackbar(`User status updated successfully`);
            }
        } catch (error) {
            console.error(error);
            showSnackbar("Action failed", "error");
        } finally {
            setSelectedUser(null);
        }
    };

    // const handleUpdateUser = async () => { ... } // Removed as backend endpoint not available

    // Filter Logic
    const filteredUsers = users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(filters.search.toLowerCase()) || u.email.toLowerCase().includes(filters.search.toLowerCase());
        const matchesRole = filters.role === 'all' || u.role === filters.role;
        const matchesStatus = filters.status === 'all'
            ? true
            : filters.status === 'Active' ? u.is_active
                : !u.is_active;
        return matchesSearch && matchesRole && matchesStatus;
    });

    const columns = [
        {
            id: 'name', label: 'User Details', render: (row) => (
                <Box>
                    <Typography variant="body2" fontWeight="bold">{row.name}</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">{row.email}</Typography>
                    <Typography variant="caption" color="text.secondary">{row.phone || 'N/A'}</Typography>
                </Box>
            )
        },
        {
            id: 'role', label: 'Role', render: (row) => (
                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{row.role}</Typography>
            )
        },
        { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.is_active ? 'Active' : 'Blocked'} /> },
        {
            id: 'created_at',
            label: 'Joined Date',
            render: (row) => (
                <Typography variant="body2">
                    {row.created_at ? new Date(row.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                </Typography>
            )
        },
        {
            id: 'actions', label: 'Actions', align: 'right', render: (row) => (
                <IconButton onClick={(e) => handleOpenMenu(e, row)}>
                    <MoreIcon />
                </IconButton>
            )
        }
    ];

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>User Management</Typography>

            <FilterPanel
                filters={[
                    {
                        name: 'role', label: 'Role', value: filters.role, options: [
                            { label: 'Donor', value: 'donor' },
                            { label: 'NGO', value: 'receiver' },
                            { label: 'Volunteer', value: 'volunteer' }
                        ]
                    },
                    {
                        name: 'status', label: 'Status', value: filters.status, options: [
                            { label: 'Active', value: 'Active' },
                            { label: 'Blocked', value: 'Blocked' }
                        ]
                    }
                ]}
                onFilterChange={handleFilterChange}
                onReset={handleResetFilters}
            />

            <DataTable
                columns={columns}
                data={filteredUsers}
                loading={loading}
                totalItems={filteredUsers.length}
            />

            {/* User Action Menu */}
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseMenu}>
                <MenuItem onClick={() => handleCloseMenu()}>
                    <ListItemIcon><ViewIcon fontSize="small" /></ListItemIcon>
                    <ListItemText>View Profile</ListItemText>
                </MenuItem>

                {selectedUser?.is_active ? (
                    <MenuItem onClick={() => handleActionClick('block')}>
                        <ListItemIcon><BlockIcon fontSize="small" color="error" /></ListItemIcon>
                        <ListItemText sx={{ color: 'error.main' }}>Block User</ListItemText>
                    </MenuItem>
                ) : (
                    <MenuItem onClick={() => handleActionClick('unblock')}>
                        <ListItemIcon><ActiveIcon fontSize="small" color="success" /></ListItemIcon>
                        <ListItemText sx={{ color: 'success.main' }}>Restore User</ListItemText>
                    </MenuItem>
                )}
                <MenuItem onClick={() => handleActionClick('delete')}>
                    <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
                    <ListItemText sx={{ color: 'error.main' }}>Delete Permanent</ListItemText>
                </MenuItem>
            </Menu>

            {/* Confirm Actions */}
            <ConfirmDialog
                open={confirm.open}
                title={confirm.title}
                description={confirm.desc}
                severity={confirm.severity}
                onConfirm={handleConfirmAction}
                onCancel={() => {
                    setConfirm({ ...confirm, open: false });
                    setSelectedUser(null);
                }}
            />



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

export default UserManagement;

import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Box,
    Button,
    Chip,
    Avatar,
    IconButton,
    Menu,
    MenuItem
} from '@mui/material';
import { MoreVert as MoreIcon, CheckCircle as ApproveIcon, Block as BlockIcon } from '@mui/icons-material';

const UserTable = ({ users, onUpdateStatus }) => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [selectedUser, setSelectedUser] = React.useState(null);

    const handleOpenMenu = (event, user) => {
        setAnchorEl(event.currentTarget);
        setSelectedUser(user);
    };

    const handleCloseMenu = () => {
        setAnchorEl(null);
        setSelectedUser(null);
    };

    const handleAction = (status) => {
        onUpdateStatus(selectedUser.id, status);
        handleCloseMenu();
    };

    return (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <Table>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                        <TableCell><strong>User</strong></TableCell>
                        <TableCell><strong>Role</strong></TableCell>
                        <TableCell><strong>Joined</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                        <TableCell align="right"><strong>Actions</strong></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id} hover>
                            <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Avatar sx={{ mr: 2, bgcolor: 'secondary.light', fontSize: '1rem' }}>
                                        {user.name.charAt(0)}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="body2" fontWeight="medium">{user.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                                    </Box>
                                </Box>
                            </TableCell>
                            <TableCell>
                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{user.role}</Typography>
                            </TableCell>
                            <TableCell>{user.joined}</TableCell>
                            <TableCell>
                                <Chip
                                    label={user.status}
                                    size="small"
                                    color={user.status === 'Active' ? 'success' : user.status === 'Pending' ? 'warning' : 'error'}
                                />
                            </TableCell>
                            <TableCell align="right">
                                <IconButton onClick={(e) => handleOpenMenu(e, user)}>
                                    <MoreIcon />
                                </IconButton>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleCloseMenu}
            >
                <MenuItem onClick={() => handleAction('Active')}>
                    <ApproveIcon fontSize="small" sx={{ mr: 1, color: 'success.main' }} /> Approve / Activate
                </MenuItem>
                <MenuItem onClick={() => handleAction('Suspended')}>
                    <BlockIcon fontSize="small" sx={{ mr: 1, color: 'error.main' }} /> Suspend
                </MenuItem>
            </Menu>
        </TableContainer>
    );
};

export default UserTable;

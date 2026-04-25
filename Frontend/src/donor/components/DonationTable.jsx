import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Tooltip
} from '@mui/material';
import { Edit as EditIcon, Cancel as CancelIcon, Visibility as ViewIcon } from '@mui/icons-material';
import StatusChip from './StatusChip';

const DonationTable = ({ donations, actions, onView, onEdit, onCancel, onStatusClick }) => {
    // API uses: posted, accepted, picked, delivered, cancelled, expired, rejected
    const canEdit = (status) => status === 'posted';
    const canCancel = (status) => ['posted', 'accepted', 'picked'].includes(status);

    const handleStatusClick = (e, row) => {
        e.stopPropagation();
        if (onStatusClick) onStatusClick(row);
        else if (onView) onView(row);
    };

    return (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
            <Table sx={{ minWidth: 650 }} aria-label="donation table">
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                        <TableCell><strong>Food</strong></TableCell>
                        <TableCell><strong>Quantity</strong></TableCell>
                        <TableCell><strong>Volunteer</strong></TableCell>
                        <TableCell><strong>Posted</strong></TableCell>
                        <TableCell><strong>Expiry</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                        {actions && <TableCell align="right"><strong>Actions</strong></TableCell>}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {donations.length > 0 ? donations.map((row) => (
                        <TableRow key={row.id} hover>
                            <TableCell>{row.food_type || row.foodName || '—'}</TableCell>
                            <TableCell>{row.quantity}</TableCell>
                            <TableCell>{row.volunteer || 'Not assigned'}</TableCell>
                            <TableCell>{row.created_at ? new Date(row.created_at).toLocaleDateString() : (row.postedDate || '—')}</TableCell>
                            <TableCell>{row.expiry_time ? new Date(row.expiry_time).toLocaleDateString() : (row.expiryTime ? new Date(row.expiryTime).toLocaleDateString() : '—')}</TableCell>
                            <TableCell>
                                <StatusChip
                                    status={row.status}
                                    onClick={onView || onStatusClick ? (e) => handleStatusClick(e, row) : undefined}
                                    clickable={Boolean(onView || onStatusClick)}
                                />
                            </TableCell>
                            {actions && (
                                <TableCell align="right">
                                    {onView && (
                                        <Tooltip title="View details">
                                            <IconButton size="small" onClick={() => onView(row)}><ViewIcon /></IconButton>
                                        </Tooltip>
                                    )}
                                    {onEdit && canEdit(row.status) && (
                                        <Tooltip title="Edit">
                                            <IconButton size="small" color="primary" onClick={() => onEdit(row)}><EditIcon /></IconButton>
                                        </Tooltip>
                                    )}
                                    {onCancel && canCancel(row.status) && (
                                        <Tooltip title="Cancel donation">
                                            <IconButton size="small" color="error" onClick={() => onCancel(row.id)}><CancelIcon /></IconButton>
                                        </Tooltip>
                                    )}
                                </TableCell>
                            )}
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                No donations found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default DonationTable;

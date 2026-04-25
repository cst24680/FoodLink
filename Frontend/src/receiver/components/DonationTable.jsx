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
    Box
} from '@mui/material';
import StatusChip from './StatusChip';

const DonationTable = ({ donations }) => {
    return (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                        <TableCell><strong>Food Details</strong></TableCell>
                        <TableCell><strong>Donor</strong></TableCell>
                        <TableCell><strong>Donor Contact</strong></TableCell>
                        <TableCell><strong>Quantity</strong></TableCell>
                        <TableCell><strong>Volunteer</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {donations.length > 0 ? donations.map((row) => (
                        <TableRow key={row.id} hover>
                            <TableCell>
                                <Typography variant="body2" fontWeight="medium">{row.foodName || row.food_type}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Pickup: {new Date(row.pickupTime || row.created_at).toLocaleString()}
                                </Typography>
                            </TableCell>
                            <TableCell>{row.donor}</TableCell>
                            <TableCell>{row.donor_phone || '—'}</TableCell>
                            <TableCell>{row.quantity}</TableCell>
                            <TableCell>{row.volunteer || 'Unassigned'}</TableCell>
                            <TableCell>
                                <StatusChip status={row.status} />
                            </TableCell>
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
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

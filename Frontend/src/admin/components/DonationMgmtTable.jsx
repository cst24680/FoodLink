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
    Chip
} from '@mui/material';

const DonationMgmtTable = ({ donations }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered': return 'success';
            case 'Picked Up': return 'primary';
            case 'Accepted': return 'info';
            default: return 'warning';
        }
    };

    return (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <Table>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                        <TableCell><strong>Food Item</strong></TableCell>
                        <TableCell><strong>Donor</strong></TableCell>
                        <TableCell><strong>Receiver (NGO)</strong></TableCell>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {donations.map((row) => (
                        <TableRow key={row.id} hover>
                            <TableCell>
                                <Typography variant="body2" fontWeight="medium">{row.foodName}</Typography>
                            </TableCell>
                            <TableCell>{row.donor}</TableCell>
                            <TableCell>{row.receiver || 'Searching...'}</TableCell>
                            <TableCell>{row.date}</TableCell>
                            <TableCell>
                                <Chip
                                    label={row.status}
                                    size="small"
                                    color={getStatusColor(row.status)}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default DonationMgmtTable;

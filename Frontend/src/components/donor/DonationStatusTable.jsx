import React from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Typography,
    Box
} from '@mui/material';

const getStatusColor = (status) => {
    switch (status) {
        case 'Pending': return 'warning';
        case 'Accepted': return 'info';
        case 'Picked Up': return 'primary';
        case 'Delivered': return 'success';
        default: return 'default';
    }
};

const DonationStatusTable = ({ donations }) => {
    if (!donations || donations.length === 0) {
        return <Typography color="text.secondary" align="center" sx={{ py: 2 }}>No donations found.</Typography>;
    }

    return (
        <TableContainer component={Paper} elevation={2}>
            <Table sx={{ minWidth: 650 }} aria-label="donation status table">
                <TableHead sx={{ bgcolor: 'background.default' }}>
                    <TableRow>
                        <TableCell><strong>Food Type</strong></TableCell>
                        <TableCell><strong>Quantity</strong></TableCell>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {donations.map((row) => (
                        <TableRow
                            key={row.id}
                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                        >
                            <TableCell component="th" scope="row">
                                <Box>
                                    <Typography variant="body1">{row.foodType}</Typography>
                                    {row.location && <Typography variant="caption" color="text.secondary">{row.location}</Typography>}
                                </Box>
                            </TableCell>
                            <TableCell>{row.quantity}</TableCell>
                            <TableCell>{row.date}</TableCell>
                            <TableCell>
                                <Chip
                                    label={row.status}
                                    color={getStatusColor(row.status)}
                                    size="small"
                                    variant="outlined"
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default DonationStatusTable;

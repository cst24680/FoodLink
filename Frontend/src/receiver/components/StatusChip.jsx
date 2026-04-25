import React from 'react';
import { Chip } from '@mui/material';

const StatusChip = ({ status }) => {
    let color = 'default';

    switch (status) {
        case 'Pending':
            color = 'warning';
            break;
        case 'Accepted':
            color = 'info';
            break;
        case 'Picked':
            color = 'primary';
            break;
        case 'Delivered':
        case 'Completed':
            color = 'success';
            break;
        case 'Cancelled':
        case 'Expired':
        case 'Rejected':
            color = 'error';
            break;
        default:
            color = 'default';
    }

    return (
        <Chip
            label={status}
            color={color}
            size="small"
            sx={{ fontWeight: 'bold', borderRadius: 1 }}
        />
    );
};

export default StatusChip;

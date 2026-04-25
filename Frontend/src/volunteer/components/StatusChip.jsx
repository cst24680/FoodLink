
import React from 'react';
import { Chip } from '@mui/material';
import {
    AccessTime as PendingIcon,
    CheckCircle as CompletedIcon,
    LocalShipping as ShippingIcon,
    Cancel as CancelIcon
} from '@mui/icons-material';

const StatusChip = ({ status }) => {
    let color = 'default';
    let icon = null;

    switch (status) {
        case 'Available':
            color = 'info';
            icon = <PendingIcon />;
            break;
        case 'Accepted':
            color = 'warning';
            icon = <PendingIcon />;
            break;
        case 'Picked Up':
            color = 'primary';
            icon = <ShippingIcon />;
            break;
        case 'Completed':
            color = 'success';
            icon = <CompletedIcon />;
            break;
        case 'Cancelled':
            color = 'error';
            icon = <CancelIcon />;
            break;
        default:
            color = 'default';
    }

    return (
        <Chip
            label={status}
            color={color}
            size="small"
            icon={icon}
            sx={{ fontWeight: 'bold' }}
        />
    );
};

export default StatusChip;

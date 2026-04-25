import React from 'react';
import { Chip } from '@mui/material';

const StatusChip = ({ status, size = 'small' }) => {
    const getStatusConfig = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
            case 'approved':
            case 'delivered':
            case 'resolved':
                return { color: 'success', label: status };
            case 'pending':
            case 'accepted':
            case 'open':
                return { color: 'warning', label: status };
            case 'blocked':
            case 'rejected':
            case 'canceled':
            case 'error':
                return { color: 'error', label: status };
            case 'picked up':
            case 'available':
            case 'in-progress':
                return { color: 'info', label: status };
            default:
                return { color: 'default', label: status || 'Unknown' };
        }
    };

    const config = getStatusConfig(status);

    return (
        <Chip
            label={config.label}
            color={config.color}
            size={size}
            variant="filled"
            sx={{ fontWeight: 'bold', textTransform: 'capitalize' }}
        />
    );
};

export default StatusChip;

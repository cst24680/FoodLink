import React from 'react';
import { Chip } from '@mui/material';

const statusMap = {
    posted: { label: 'Posted', color: 'warning' },
    accepted: { label: 'Accepted', color: 'info' },
    picked: { label: 'Picked up', color: 'primary' },
    delivered: { label: 'Delivered', color: 'success' },
    cancelled: { label: 'Cancelled', color: 'error' },
    expired: { label: 'Expired', color: 'error' },
    rejected: { label: 'Rejected', color: 'error' },
    // Legacy/capitalized
    Pending: { label: 'Pending', color: 'warning' },
    Accepted: { label: 'Accepted', color: 'info' },
    Picked: { label: 'Picked', color: 'primary' },
    Delivered: { label: 'Delivered', color: 'success' },
    Completed: { label: 'Completed', color: 'success' },
    Cancelled: { label: 'Cancelled', color: 'error' },
    Expired: { label: 'Expired', color: 'error' },
};

const StatusChip = ({ status, onClick, clickable }) => {
    const config = statusMap[status] || { label: status || '—', color: 'default' };
    return (
        <Chip
            label={config.label}
            color={config.color}
            size="small"
            variant="outlined"
            onClick={clickable ? onClick : undefined}
            sx={{
                fontWeight: 600,
                ...(clickable && { cursor: 'pointer', '&:hover': { opacity: 0.9 } }),
            }}
        />
    );
};

export default StatusChip;

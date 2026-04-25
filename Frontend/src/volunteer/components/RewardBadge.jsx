import React from 'react';
import { Box, Typography, alpha, Tooltip } from '@mui/material';
import {
    LocalShipping as FirstDeliveryIcon,
    VolunteerActivism as HelperIcon,
    Favorite as ImpactIcon,
    Star as SuperIcon,
    MilitaryTech as HeroIcon
} from '@mui/icons-material';

const BADGE_ICONS = {
    'First Delivery': FirstDeliveryIcon,
    'Helper': HelperIcon,
    'Impact Maker': ImpactIcon,
    'Super Volunteer': SuperIcon,
    'Hero': HeroIcon
};

const RewardBadge = ({ name, unlocked, limit, color: colorProp }) => {
    const defaultColors = {
        'First Delivery': '#2e7d32',
        'Helper': '#1976d2',
        'Impact Maker': '#7b1fa2',
        'Super Volunteer': '#ed6c02',
        'Hero': '#c62828'
    };
    const color = colorProp || defaultColors[name] || '#673ab7';
    const Icon = BADGE_ICONS[name] || BADGE_ICONS['First Delivery'];

    return (
        <Tooltip
            title={
                unlocked
                    ? `${name} — Unlocked! (${limit} delivery${limit !== 1 ? 's' : ''} completed)`
                    : `Complete ${limit} delivery${limit !== 1 ? 's' : ''} to unlock`
            }
        >
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    opacity: unlocked ? 1 : 0.45,
                    filter: unlocked ? 'none' : 'grayscale(0.8)',
                    transition: 'all 0.3s ease',
                    cursor: 'default'
                }}
            >
                <Box
                    sx={{
                        width: 72,
                        height: 72,
                        borderRadius: '50%',
                        bgcolor: alpha(color, 0.15),
                        border: `3px solid ${color}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: color,
                        boxShadow: unlocked ? `0 4px 20px ${alpha(color, 0.35)}` : 'none'
                    }}
                >
                    <Icon sx={{ fontSize: 36 }} />
                </Box>
                <Typography variant="caption" fontWeight="700" color={unlocked ? 'text.primary' : 'text.disabled'}>
                    {name}
                </Typography>
                {!unlocked && (
                    <Typography variant="caption" color="text.disabled">
                        {limit} delivery{limit !== 1 ? 's' : ''}
                    </Typography>
                )}
            </Box>
        </Tooltip>
    );
};

export default RewardBadge;

import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    LinearProgress,
    Stack,
    Skeleton,
    alpha,
    useTheme,
    Avatar,
    Chip,
} from '@mui/material';
import {
    EmojiEvents as TrophyIcon,
    LocalShipping as DeliveryIcon,
    TrendingUp as ProgressIcon,
} from '@mui/icons-material';
import RewardBadge from '../components/RewardBadge';
import { getRewards } from '../services/volunteerService';

const Rewards = () => {
    const theme = useTheme();
    const [rewards, setRewards] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRewards = async () => {
            try {
                const data = await getRewards();
                setRewards(data);
            } catch {
                setRewards({
                    points: 0,
                    completedDeliveries: 0,
                    rank: 'Bronze',
                    nextRank: 'Silver',
                    progress: 0,
                    threshold: 100,
                    badges: [],
                    leaderboard: [],
                });
            } finally {
                setLoading(false);
            }
        };
        fetchRewards();
    }, []);

    const unlockedCount = rewards?.badges?.filter((b) => b.unlocked).length ?? 0;
    const totalBadges = rewards?.badges?.length ?? 5;

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', pb: 6 }}>
            {/* Hero */}
            <Box
                sx={{
                    mb: 4,
                    py: 4,
                    px: 3,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.14)} 0%, ${alpha(theme.palette.secondary?.main || theme.palette.primary.main, 0.08)} 100%)`,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}>
                        <TrophyIcon />
                    </Box>
                    <Typography variant="h4" fontWeight="800" sx={{ letterSpacing: '-0.02em' }}>
                        Rewards & impact
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520, pl: 6.5 }}>
                    Earn badges with every delivery. First delivery unlocks your first badge—then keep going.
                </Typography>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, gap: 3 }}>
                {/* Left: Points, rank, badges */}
                <Stack spacing={3}>
                    {/* Points & rank card */}
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: alpha('#000', 0.08),
                            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        }}
                    >
                        {loading ? (
                            <Stack spacing={2}>
                                <Skeleton variant="text" width={120} height={32} />
                                <Skeleton variant="rectangular" height={48} sx={{ borderRadius: 1 }} />
                                <Skeleton variant="text" width={180} />
                            </Stack>
                        ) : (
                            <>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                                    <Box>
                                        <Typography variant="overline" color="text.secondary" fontWeight="600">
                                            Your progress
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mt: 0.5 }}>
                                            <Typography variant="h3" fontWeight="800" color="primary.main">
                                                {rewards.points}
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                points
                                            </Typography>
                                            <Chip
                                                icon={<DeliveryIcon sx={{ fontSize: 18 }} />}
                                                label={`${rewards.completedDeliveries} delivery${rewards.completedDeliveries !== 1 ? 's' : ''}`}
                                                size="small"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </Box>
                                    </Box>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Rank
                                        </Typography>
                                        <Typography variant="h6" fontWeight="700" color="text.primary">
                                            {rewards.rank}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Next: {rewards.nextRank}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ mt: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Progress to {rewards.nextRank}
                                        </Typography>
                                        <Typography variant="caption" fontWeight="700">
                                            {Math.round(rewards.progress)}%
                                        </Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={Math.min(rewards.progress, 100)}
                                        sx={{
                                            height: 8,
                                            borderRadius: 1,
                                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                                            '& .MuiLinearProgress-bar': { borderRadius: 1 },
                                        }}
                                    />
                                </Box>
                            </>
                        )}
                    </Paper>

                    {/* Badges */}
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: alpha('#000', 0.08),
                            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                            <Typography variant="h6" fontWeight="700">
                                Badges
                            </Typography>
                            {!loading && (
                                <Typography variant="body2" color="text.secondary">
                                    {unlockedCount} of {totalBadges} unlocked
                                </Typography>
                            )}
                        </Box>
                        {loading ? (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center', py: 2 }}>
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} variant="circular" width={72} height={72} />
                                ))}
                            </Box>
                        ) : (
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 3,
                                    justifyContent: { xs: 'center', sm: 'flex-start' },
                                    alignItems: 'flex-start',
                                }}
                            >
                                {rewards.badges.map((badge) => (
                                    <RewardBadge
                                        key={badge.name}
                                        name={badge.name}
                                        unlocked={badge.unlocked}
                                        limit={badge.limit}
                                        color={badge.color}
                                    />
                                ))}
                            </Box>
                        )}
                        {!loading && rewards.completedDeliveries === 0 && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                                Complete your first delivery to unlock the First Delivery badge.
                            </Typography>
                        )}
                    </Paper>
                </Stack>

                {/* Right: Leaderboard */}
                <Paper
                    sx={{
                        p: 3,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: alpha('#000', 0.08),
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        height: 'fit-content',
                        position: { lg: 'sticky' },
                        top: { lg: 24 },
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <ProgressIcon color="primary" />
                        <Typography variant="h6" fontWeight="700">
                            Leaderboard
                        </Typography>
                    </Box>
                    {loading ? (
                        <Stack spacing={1.5}>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Skeleton variant="circular" width={28} height={28} />
                                    <Skeleton width="60%" height={24} />
                                    <Skeleton width={40} height={20} />
                                </Box>
                            ))}
                        </Stack>
                    ) : rewards.leaderboard.length > 0 ? (
                        <Stack spacing={0.5}>
                            {rewards.leaderboard.slice(0, 10).map((user, index) => {
                                const isYou = user.name.includes('(You)');
                                return (
                                    <Box
                                        key={`${user.name}-${index}`}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.5,
                                            py: 1.25,
                                            px: 1.5,
                                            borderRadius: 2,
                                            bgcolor: isYou ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                                            border: isYou ? '1px solid' : 'none',
                                            borderColor: alpha(theme.palette.primary.main, 0.3),
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            fontWeight="700"
                                            sx={{
                                                width: 24,
                                                color: index === 0 ? 'warning.main' : 'text.secondary',
                                            }}
                                        >
                                            {index + 1}
                                        </Typography>
                                        <Avatar
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                bgcolor: index === 0 ? 'warning.main' : 'primary.main',
                                                fontSize: '0.85rem',
                                            }}
                                        >
                                            {user.name.charAt(0)}
                                        </Avatar>
                                        <Typography
                                            variant="body2"
                                            fontWeight={isYou ? 700 : 500}
                                            sx={{ flex: 1 }}
                                            noWrap
                                        >
                                            {user.name}
                                        </Typography>
                                        <Chip
                                            label={`${user.points} pts`}
                                            size="small"
                                            sx={{ fontWeight: 700 }}
                                        />
                                    </Box>
                                );
                            })}
                        </Stack>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            No leaderboard data yet. Complete deliveries to earn points and appear here.
                        </Typography>
                    )}
                </Paper>
            </Box>
        </Box>
    );
};

export default Rewards;

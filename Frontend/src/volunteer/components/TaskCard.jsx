
import React from 'react';
import { Card, CardContent, Typography, Box, Button, Chip, Stack, Divider } from '@mui/material';
import {
    LocationOn as LocationIcon,
    Scale as QuantityIcon,
    Timer as ExpiryIcon,
    DirectionsCar as DistanceIcon
} from '@mui/icons-material';

const TaskCard = ({ task, onAccept, onIgnore, loading }) => {
    const isHighUrgency = task.urgency === 'High';

    return (
        <Card sx={{
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            border: isHighUrgency ? '1px solid rgba(244, 67, 54, 0.3)' : 'none',
            position: 'relative',
            overflow: 'visible'
        }}>
            {isHighUrgency && (
                <Chip
                    label="Urgent"
                    color="error"
                    size="small"
                    sx={{ position: 'absolute', top: -10, right: 20, fontWeight: 'bold' }}
                />
            )}
            <CardContent>
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="h6" fontWeight="bold" color="text.primary">
                            {task.foodType}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Pickup from {task.donor}
                        </Typography>
                    </Box>

                    <Divider />

                    <Stack spacing={1.5}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <LocationIcon fontSize="small" color="action" />
                            <Box>
                                <Typography variant="caption" color="text.secondary" display="block">Delivery To</Typography>
                                <Typography variant="body2" fontWeight={500}>{task.receiver}</Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <DistanceIcon fontSize="inherit" color="action" />
                                <Typography variant="caption" fontWeight={600}>{task.distance}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <QuantityIcon fontSize="inherit" color="action" />
                                <Typography variant="caption" fontWeight={600}>{task.foodQuantity}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <ExpiryIcon fontSize="inherit" color={isHighUrgency ? "error" : "action"} />
                                <Typography variant="caption" fontWeight={600} color={isHighUrgency ? "error" : "inherit"}>
                                    Exp in {task.expiryTime}
                                </Typography>
                            </Box>
                        </Box>
                    </Stack>

                    <Box sx={{ pt: 1, display: 'flex', gap: 1 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            color="secondary"
                            onClick={() => onAccept(task.id)}
                            disabled={loading}
                        >
                            Accept Task
                        </Button>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={() => onIgnore(task.id)}
                            disabled={loading}
                        >
                            Ignore
                        </Button>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};

export default TaskCard;

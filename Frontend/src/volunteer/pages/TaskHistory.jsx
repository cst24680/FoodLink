
import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Skeleton,
    alpha
} from '@mui/material';
import { MilitaryTech as PointIcon } from '@mui/icons-material';
import { getTaskHistory } from '../services/volunteerService';

const TaskHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const data = await getTaskHistory();
            setHistory(data);
            setLoading(false);
        };
        fetchHistory();
    }, []);

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
                {loading ? <Skeleton width={200} /> : "Task History"}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                {loading ? <Skeleton width={400} /> : "Review your past contributions and earned rewards."}
            </Typography>

            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
                <Table>
                    <TableHead sx={{ bgcolor: alpha('#f5f5f5', 0.5) }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Task ID</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Partner Info</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Distance</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }} align="right">Points</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            [1, 2, 3, 4, 5].map((i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton width={40} /></TableCell>
                                    <TableCell>
                                        <Skeleton width={120} />
                                        <Skeleton width={80} />
                                    </TableCell>
                                    <TableCell><Skeleton width={80} /></TableCell>
                                    <TableCell><Skeleton width={60} /></TableCell>
                                    <TableCell align="right"><Skeleton width={40} sx={{ ml: 'auto' }} /></TableCell>
                                </TableRow>
                            ))
                        ) : (
                            history.map((row) => (
                                <TableRow key={row.id} hover>
                                    <TableCell sx={{ fontWeight: 500 }}>{row.id}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="bold">{row.donor}</Typography>
                                        <Typography variant="caption" color="text.secondary">To: {row.receiver}</Typography>
                                    </TableCell>
                                    <TableCell>{row.date}</TableCell>
                                    <TableCell>{row.distance}</TableCell>
                                    <TableCell align="right">
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5, color: '#673ab7' }}>
                                            <Typography variant="body2" fontWeight="bold">+{row.points}</Typography>
                                            <PointIcon fontSize="small" />
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default TaskHistory;

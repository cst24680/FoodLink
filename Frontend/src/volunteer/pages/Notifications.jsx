
import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    IconButton,
    Divider,
    Skeleton,
    alpha,
    Button
} from '@mui/material';
import {
    Notifications as NoteIcon,
    MilitaryTech as AwardIcon,
    Assignment as TaskIcon,
    DoneAll as ReadIcon,
    Circle as UnreadIcon
} from '@mui/icons-material';
import { getNotifications, markNotificationRead } from '../services/volunteerService';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        const data = await getNotifications();
        setNotifications(data);
        setLoading(false);
    };

    const handleMarkRead = async (id) => {
        await markNotificationRead(id);
        setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const handleMarkAllRead = async () => {
        for (const n of notifications) {
            if (!n.read) await markNotificationRead(n.id);
        }
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    return (
        <Box maxWidth="md">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {loading ? <Skeleton width={200} /> : "Notifications"}
                </Typography>
                {!loading && (
                    <Button
                        startIcon={<ReadIcon />}
                        size="small"
                        onClick={handleMarkAllRead}
                        disabled={notifications.every(n => n.read)}
                    >
                        Mark all as read
                    </Button>
                )}
            </Box>

            <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
                <List sx={{ p: 0 }}>
                    {loading ? (
                        [1, 2, 3, 4, 5].map((i) => (
                            <React.Fragment key={i}>
                                <ListItem sx={{ p: 3 }}>
                                    <ListItemIcon>
                                        <Skeleton variant="rectangular" width={48} height={48} sx={{ borderRadius: 2 }} />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={<Skeleton width="80%" />}
                                        secondary={<Skeleton width="40%" />}
                                    />
                                </ListItem>
                                {i < 5 && <Divider />}
                            </React.Fragment>
                        ))
                    ) : notifications.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography color="text.secondary">No notifications yet.</Typography>
                        </Box>
                    ) : (
                        notifications.map((note, index) => (
                            <React.Fragment key={note.id}>
                                <ListItem
                                    sx={{
                                        p: 3,
                                        bgcolor: note.read ? 'transparent' : alpha('#673ab7', 0.03),
                                        transition: 'background-color 0.3s ease',
                                        '&:hover': { bgcolor: alpha('#000', 0.02) }
                                    }}
                                    secondaryAction={
                                        !note.read && (
                                            <IconButton edge="end" onClick={() => handleMarkRead(note.id)} title="Mark as read">
                                                <UnreadIcon sx={{ fontSize: 12, color: 'secondary.main' }} />
                                            </IconButton>
                                        )
                                    }
                                >
                                    <ListItemIcon>
                                        <Box sx={{
                                            p: 1.5,
                                            borderRadius: 2,
                                            bgcolor: alpha(note.type === 'points' || note.type === 'reward' ? '#673ab7' : '#2196f3', 0.1),
                                            color: note.type === 'points' || note.type === 'reward' ? '#673ab7' : '#2196f3',
                                            display: 'flex'
                                        }}>
                                            {note.type === 'points' || note.type === 'reward' ? <AwardIcon /> : <TaskIcon />}
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={note.message}
                                        secondary={note.date}
                                        primaryTypographyProps={{
                                            fontWeight: note.read ? 400 : 700,
                                            variant: 'body1',
                                            sx: { mb: 0.5 }
                                        }}
                                        secondaryTypographyProps={{ variant: 'caption' }}
                                    />
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        ))
                    )}
                </List>
            </Paper>
        </Box>
    );
};

export default Notifications;

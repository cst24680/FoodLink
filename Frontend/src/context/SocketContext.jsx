import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8800';

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [lastNotification, setLastNotification] = useState(null);

    useEffect(() => {
        if (!user?.id || !user?.token) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
            return;
        }
        const s = io(SOCKET_URL, {
            auth: { userId: user.id },
            query: { userId: user.id },
        });
        s.on('notification', (data) => {
            setLastNotification(data);
        });
        setSocket(s);
        return () => {
            s.disconnect();
        };
    }, [user?.id, user?.token]);

    return (
        <SocketContext.Provider value={{ socket, lastNotification, setLastNotification }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);

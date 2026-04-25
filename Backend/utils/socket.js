let io = null;

export const setIO = (serverIO) => {
    io = serverIO;
};

export const getIO = () => io;

export const emitToUser = (userId, event, data) => {
    if (io) {
        io.to(`user-${userId}`).emit(event, data);
    }
};

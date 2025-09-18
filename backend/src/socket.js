import { Server as SocketIOServer } from 'socket.io';

export function createSocketServer(httpServer, clientUrl) {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: clientUrl }
  });

  const onlineUserIds = new Set();
  const socketIdToUserId = new Map();
  const userIdToConnectionCount = new Map();
  const typingUserIds = new Set();
  const lastActivityByUserId = new Map();
  const INACTIVE_AFTER_MS = 30_000;

  function touch(userId) {
    if (!userId) return;
    lastActivityByUserId.set(userId, Date.now());
  }

  function broadcastPresence() {
    const now = Date.now();
    const online = Array.from(onlineUserIds);
    const inactive = online.filter(id => (now - (lastActivityByUserId.get(id) || 0)) > INACTIVE_AFTER_MS);
    const active = online.filter(id => !inactive.includes(id));
    io.emit('presence:update', { online: active, inactive });
  }

  io.on('connection', socket => {
    socket.on('user:online', userId => {
      if (!userId) return;
      socketIdToUserId.set(socket.id, userId);
      const prev = userIdToConnectionCount.get(userId) || 0;
      userIdToConnectionCount.set(userId, prev + 1);
      onlineUserIds.add(userId);
      touch(userId);
      broadcastPresence();
    });

    socket.on('message:new', message => {
      io.emit('message:incoming', message);
      if (message?.user?.id) {
        touch(message.user.id);
        broadcastPresence();
      }
    });

    socket.on('typing:start', userId => {
      if (!userId) return;
      typingUserIds.add(userId);
      touch(userId);
      io.emit('typing:update', Array.from(typingUserIds));
      broadcastPresence();
    });

    socket.on('typing:stop', userId => {
      if (!userId) return;
      typingUserIds.delete(userId);
      touch(userId);
      io.emit('typing:update', Array.from(typingUserIds));
      broadcastPresence();
    });

    socket.on('disconnect', () => {
      const userId = socketIdToUserId.get(socket.id);
      if (userId) {
        socketIdToUserId.delete(socket.id);
        const prev = userIdToConnectionCount.get(userId) || 1;
        const next = prev - 1;
        if (next <= 0) {
          userIdToConnectionCount.delete(userId);
          onlineUserIds.delete(userId);
          typingUserIds.delete(userId);
        } else {
          userIdToConnectionCount.set(userId, next);
        }
      }
      io.emit('users:online', Array.from(onlineUserIds));
      io.emit('typing:update', Array.from(typingUserIds));
      broadcastPresence();
    });
  });

  // Periodic presence refresh to move users to inactive after threshold
  setInterval(() => {
    if (onlineUserIds.size > 0) broadcastPresence();
  }, 5000);

  return io;
}



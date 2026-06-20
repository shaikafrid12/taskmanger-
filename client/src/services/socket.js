import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: false, // Don't connect automatically, connect only when logged in
  transports: ['polling', 'websocket'], // Allow polling for reliable connection handshakes
});

export const connectSocket = (userId) => {
  if (!socket.connected) {
    socket.connect();
    socket.emit('join_user_room', userId);
    console.log('Socket client connecting & joining user room...');
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log('Socket client disconnected.');
  }
};

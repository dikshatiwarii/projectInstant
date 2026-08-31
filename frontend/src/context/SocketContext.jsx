import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Connect to WebSocket backend
    const socketInstance = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('⚡ Connected to Socket.io server');
      setIsConnected(true);
      socketInstance.emit('join:dashboard');
      socketInstance.emit('join:bookings');
    });

    socketInstance.on('disconnect', () => {
      console.log('⚡ Disconnected from Socket.io server');
      setIsConnected(false);
    });

    socketInstance.on('booking:statusChanged', (data) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          title: `Booking #${data.booking?.bookingId || data.bookingId}`,
          message: `Status updated: ${data.oldStatus || 'prev'} → ${data.newStatus}`,
          type: 'info',
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 9), // keep last 10
      ]);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, notifications, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

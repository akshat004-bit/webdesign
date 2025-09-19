import React, { createContext, useContext } from 'react';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const value = {
    socket: null,
    isConnected: false,
    joinRoom: (room) => console.log(`Joining room: ${room}`),
    leaveRoom: (room) => console.log(`Leaving room: ${room}`),
    emit: (event, data) => console.log(`Emitting: ${event}`, data),
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
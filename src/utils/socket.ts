import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

let socket: Socket | null = null;

// Initialize socket connection
export const initializeSocket = (): Socket => {
  if (socket?.connected) {
    return socket;
  }

  // Socket will authenticate using cookies (withCredentials: true)
  // Backend will read token from cookies
  socket = io(SOCKET_URL, {
    withCredentials: true,
    transports: ["websocket", "polling"],
  });

  socket.on("connect", () => {
    if (socket?.id) {
      console.log("✅ Socket connected:", socket.id);
    }
  });

  socket.on("disconnect", (reason) => {
    console.log("❌ Socket disconnected:", reason);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error);
    // If connection fails due to auth, user needs to login
  });

  return socket;
};

// Get socket instance
export const getSocket = (): Socket | null => {
  if (!socket || !socket.connected) {
    return initializeSocket();
  }
  return socket;
};

// Disconnect socket
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Reconnect socket (useful after login)
export const reconnectSocket = (): Socket => {
  disconnectSocket();
  return initializeSocket();
};

export default getSocket;


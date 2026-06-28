import type { Server as HttpServer } from "node:http";

import { Server as SocketServer } from "socket.io";

let socketServer: SocketServer | null = null;

export const attachSocketServer = (
  httpServer: HttpServer,
  clientOrigin: string,
): SocketServer => {
  socketServer = new SocketServer(httpServer, {
    cors: {
      origin: clientOrigin,
      credentials: true,
    },
  });

  socketServer.on("connection", (socket) => {
    socket.emit("system.connected", {
      socketId: socket.id,
      timestamp: new Date().toISOString(),
    });
  });

  return socketServer;
};

export const getSocketServer = (): SocketServer => {
  if (!socketServer) {
    throw new Error("Socket.IO has not been initialized.");
  }

  return socketServer;
};

import type { Server as HttpServer } from "node:http";

import { Server as SocketServer } from "socket.io";

import { createCorsOrigin } from "./client-origins.js";

let socketServer: SocketServer | null = null;

export const attachSocketServer = (
  httpServer: HttpServer,
  clientOrigins: string[],
): SocketServer => {
  socketServer = new SocketServer(httpServer, {
    cors: {
      origin: createCorsOrigin(clientOrigins),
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

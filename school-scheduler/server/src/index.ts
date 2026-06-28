import { createServer } from "node:http";

import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { disconnectPrisma } from "./config/prisma.js";
import { attachSocketServer } from "./config/socket.js";

const app = createApp();
const httpServer = createServer(app);

attachSocketServer(httpServer, env.CLIENT_ORIGINS);

httpServer.listen(env.PORT, () => {
  console.info(`API listening on http://localhost:${env.PORT}`);
});

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  console.info(`${signal} received. Shutting down.`);

  await disconnectPrisma();

  await new Promise<void>((resolve, reject) => {
    httpServer.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  process.exit(0);
};

process.on("SIGINT", (signal) => {
  void shutdown(signal);
});

process.on("SIGTERM", (signal) => {
  void shutdown(signal);
});

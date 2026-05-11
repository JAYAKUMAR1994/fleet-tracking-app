import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { registerSocketHandlers } from "./socket/index.js";
import { startGpsSimulation } from "./services/gpsSimulation.service.js";

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.clientUrls,
    credentials: true
  }
});

registerSocketHandlers(io);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    logger.error(`Port ${env.port} is already in use. Stop the existing process or set a different PORT.`);
    process.exit(1);
  }
  throw error;
});

server.listen(env.port, () => {
  logger.info(`API server listening on port ${env.port}`);
});

connectDatabase()
  .then(() => {
    if (env.gpsSimulationEnabled) {
      startGpsSimulation(io);
    }
  })
  .catch((error) => {
    logger.error("MongoDB connection failed. Start MongoDB or update MONGODB_URI, then restart the backend.", {
      message: error.message
    });
  });

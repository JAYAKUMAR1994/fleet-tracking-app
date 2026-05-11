import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envJsonPath = path.resolve(__dirname, "../../env.json");
const envJson = fs.existsSync(envJsonPath) ? JSON.parse(fs.readFileSync(envJsonPath, "utf8")) : {};
const getEnv = (key, fallback) => process.env[key] ?? envJson[key] ?? fallback;
const clientUrl = getEnv("CLIENT_URL", "http://localhost:5173,http://localhost:5174");

export const env = {
  nodeEnv: getEnv("NODE_ENV", "development"),
  port: Number(getEnv("PORT", 5000)),
  mongoUri: getEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/fleet_tracking"),
  jwtSecret: getEnv("JWT_SECRET", "development-secret-change-me"),
  jwtExpiresIn: getEnv("JWT_EXPIRES_IN", "7d"),
  clientUrl,
  clientUrls: clientUrl.split(",").map((origin) => origin.trim()).filter(Boolean),
  gpsSimulationEnabled: getEnv("GPS_SIMULATION_ENABLED", "true") !== "false"
};

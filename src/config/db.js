import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";
import { User } from "../models/User.js";

const ensureDefaultAdmin = async () => {
  const email = "admin@fleetpro.local";
  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    logger.info(`Default admin already exists: ${email}`);
    return;
  }

  await User.create({
    name: "Admin",
    email,
    password: "Admin@12345",
    role: "admin",
    status: "active"
  });

  logger.info(`Default admin created: ${email}`);
};

export const connectDatabase = async () => {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  logger.info("MongoDB connected");
  await ensureDefaultAdmin();
};

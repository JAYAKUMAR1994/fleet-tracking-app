import { Router } from "express";
import { Alert } from "../models/Alert.js";
import { Driver } from "../models/Driver.js";
import { Trip } from "../models/Trip.js";
import { Vehicle } from "../models/Vehicle.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import authRoutes from "./auth.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import { createCrudRoutes } from "./sharedCrud.routes.js";
import reportRoutes from "./report.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use(authenticate);
router.use("/dashboard", dashboardRoutes);
router.use("/vehicles", createCrudRoutes(Vehicle, ["vehicleNumber", "gpsDeviceId"], authorize("admin", "manager"), "assignedDriver"));
router.use("/drivers", createCrudRoutes(Driver, ["name", "phone", "licenseNumber"], authorize("admin", "manager"), "assignedVehicle"));
router.use("/trips", createCrudRoutes(Trip, ["origin", "destination"], authorize("admin", "manager"), "vehicle driver"));
router.use("/alerts", createCrudRoutes(Alert, ["message", "type"], authorize("admin", "manager"), "vehicle driver"));
router.use("/reports", reportRoutes);

export default router;

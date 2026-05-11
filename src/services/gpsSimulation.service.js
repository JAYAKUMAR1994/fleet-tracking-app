import { Alert } from "../models/Alert.js";
import { GpsLog } from "../models/GpsLog.js";
import { Trip } from "../models/Trip.js";
import { Vehicle } from "../models/Vehicle.js";
import { logger } from "../config/logger.js";

const DELHI_CENTER = { lat: 28.6139, lng: 77.209 };

const jitter = (value, spread) => Number((value + (Math.random() - 0.5) * spread).toFixed(6));

const buildNextPoint = (vehicle) => {
  const current = vehicle.currentLocation || DELHI_CENTER;
  const speed = vehicle.status === "idle" ? Math.round(Math.random() * 5) : Math.round(20 + Math.random() * 70);
  return {
    lat: jitter(current.lat || DELHI_CENTER.lat, 0.01),
    lng: jitter(current.lng || DELHI_CENTER.lng, 0.01),
    speed,
    heading: Math.round(Math.random() * 360),
    updatedAt: new Date()
  };
};

const maybeCreateAlert = async (vehicle, point) => {
  if (point.speed > 75) {
    await Alert.create({
      type: "overspeed",
      severity: "high",
      vehicle: vehicle._id,
      driver: vehicle.assignedDriver,
      message: `${vehicle.vehicleNumber} exceeded speed limit at ${point.speed} km/h`,
      location: { lat: point.lat, lng: point.lng }
    });
  }
};

export const startGpsSimulation = (io) => {
  logger.info("GPS simulation service started");

  setInterval(async () => {
    try {
      const vehicles = await Vehicle.find({ status: { $ne: "maintenance" } }).populate("assignedDriver");
      const updates = [];

      for (const vehicle of vehicles) {
        const status = Math.random() < 0.08 ? "offline" : Math.random() < 0.22 ? "idle" : "active";
        const point = status === "offline" ? { ...vehicle.currentLocation?.toObject?.(), speed: 0, updatedAt: new Date() } : buildNextPoint(vehicle);

        vehicle.status = status;
        vehicle.ignition = status !== "offline";
        vehicle.currentLocation = point;
        vehicle.odometerKm += point.speed / 720;
        await vehicle.save();

        await GpsLog.create({
          vehicle: vehicle._id,
          gpsDeviceId: vehicle.gpsDeviceId,
          lat: point.lat,
          lng: point.lng,
          speed: point.speed,
          heading: point.heading,
          ignition: vehicle.ignition
        });

        const trip = await Trip.findOne({ vehicle: vehicle._id, status: "active" });
        if (trip && status !== "offline") {
          trip.distanceKm += point.speed / 720;
          trip.durationMinutes = Math.round((Date.now() - trip.startTime.getTime()) / 60000);
          trip.routeHistory.push({ lat: point.lat, lng: point.lng, speed: point.speed });
          await trip.save();
        }

        await maybeCreateAlert(vehicle, point);
        updates.push({
          id: vehicle._id,
          vehicleNumber: vehicle.vehicleNumber,
          type: vehicle.type,
          status: vehicle.status,
          ignition: vehicle.ignition,
          driver: vehicle.assignedDriver?.name,
          location: point
        });
      }

      io.to("tracking").emit("gps:update", updates);
      io.emit("notifications:update", { unreadAlerts: await Alert.countDocuments({ acknowledged: false }) });
    } catch (error) {
      logger.error("GPS simulation failed", { message: error.message });
    }
  }, 5000);
};

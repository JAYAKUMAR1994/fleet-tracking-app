import mongoose from "mongoose";
import { ActivityLog } from "../models/ActivityLog.js";
import { Alert } from "../models/Alert.js";
import { Driver } from "../models/Driver.js";
import { GpsLog } from "../models/GpsLog.js";
import { Trip } from "../models/Trip.js";
import { User } from "../models/User.js";
import { Vehicle } from "../models/Vehicle.js";
import { env } from "../config/env.js";

const now = Date.now();
const baseLocation = { lat: 28.6139, lng: 77.209 };
const vehicleTypes = ["truck", "van", "car", "bus", "bike"];
const vehicleStatuses = ["active", "idle", "offline", "active", "maintenance"];
const driverNames = [
  "Aarav Sharma",
  "Riya Mehta",
  "Kabir Khan",
  "Neha Rao",
  "Vikram Singh",
  "Anaya Patel",
  "Ishaan Verma",
  "Meera Nair"
];

const routeStops = [
  "Warehouse Hub",
  "Airport Depot",
  "North Plant",
  "City Center",
  "Retail Zone",
  "Industrial Park",
  "South Yard",
  "Express Terminal"
];

const buildPoint = (vehicleIndex, pointIndex) => ({
  lat: Number((baseLocation.lat + vehicleIndex * 0.014 + pointIndex * 0.003).toFixed(6)),
  lng: Number((baseLocation.lng + vehicleIndex * 0.011 + pointIndex * 0.0025).toFixed(6)),
  speed: 25 + ((vehicleIndex + pointIndex) % 8) * 7,
  heading: (vehicleIndex * 35 + pointIndex * 18) % 360,
  timestamp: new Date(now - (12 - pointIndex) * 5 * 60000)
});

const seed = async () => {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log("MongoDB connected for seeding");

  await Promise.all([
    User.deleteMany({}),
    Vehicle.deleteMany({}),
    Driver.deleteMany({}),
    Trip.deleteMany({}),
    Alert.deleteMany({}),
    GpsLog.deleteMany({}),
    ActivityLog.deleteMany({})
  ]);

  const users = await User.create([
    {
      name: "Fleet Admin",
      email: "admin@fleetpro.local",
      password: "Admin@12345",
      role: "admin",
      status: "active"
    },
    {
      name: "Operations Manager",
      email: "manager@fleetpro.local",
      password: "Manager@12345",
      role: "manager",
      status: "active"
    },
    {
      name: "Viewer User",
      email: "viewer@fleetpro.local",
      password: "Viewer@12345",
      role: "viewer",
      status: "active"
    }
  ]);

  const drivers = await Driver.insertMany(
    driverNames.map((name, index) => ({
      name,
      phone: `+91 98765 43${String(index).padStart(2, "0")}`,
      licenseNumber: `DL-2026-${1000 + index}`,
      status: index % 4 === 0 ? "on_trip" : index === 7 ? "inactive" : "available",
      address: `${42 + index}, Fleet Avenue, Delhi`
    }))
  );

  const vehicles = await Vehicle.insertMany(
    Array.from({ length: 12 }, (_, index) => {
      const current = buildPoint(index, 11);
      return {
        vehicleNumber: `DL ${String(index + 1).padStart(2, "0")} AB ${3000 + index}`,
        type: vehicleTypes[index % vehicleTypes.length],
        gpsDeviceId: `GPS-${10000 + index}`,
        assignedDriver: drivers[index % drivers.length]._id,
        status: vehicleStatuses[index % vehicleStatuses.length],
        ignition: vehicleStatuses[index % vehicleStatuses.length] !== "offline",
        odometerKm: 12500 + index * 840,
        currentLocation: {
          lat: current.lat,
          lng: current.lng,
          speed: current.speed,
          heading: current.heading,
          updatedAt: new Date()
        }
      };
    })
  );

  await Promise.all(
    drivers.map((driver, index) =>
      Driver.findByIdAndUpdate(driver._id, {
        assignedVehicle: vehicles[index % vehicles.length]._id
      })
    )
  );

  const trips = await Trip.insertMany(
    vehicles.slice(0, 10).map((vehicle, index) => {
      const routeHistory = Array.from({ length: 12 }, (_, pointIndex) => buildPoint(index, pointIndex));
      const isActive = index < 4;
      return {
        vehicle: vehicle._id,
        driver: vehicle.assignedDriver,
        startTime: new Date(now - (index + 2) * 55 * 60000),
        endTime: isActive ? undefined : new Date(now - index * 15 * 60000),
        distanceKm: 24 + index * 13.5,
        durationMinutes: 38 + index * 17,
        status: isActive ? "active" : index === 9 ? "scheduled" : "completed",
        origin: routeStops[index % routeStops.length],
        destination: routeStops[(index + 2) % routeStops.length],
        routeHistory
      };
    })
  );

  const gpsLogs = vehicles.flatMap((vehicle, vehicleIndex) =>
    Array.from({ length: 18 }, (_, pointIndex) => {
      const point = buildPoint(vehicleIndex, pointIndex);
      return {
        vehicle: vehicle._id,
        gpsDeviceId: vehicle.gpsDeviceId,
        lat: point.lat,
        lng: point.lng,
        speed: vehicle.status === "offline" ? 0 : point.speed,
        heading: point.heading,
        ignition: vehicle.ignition,
        recordedAt: new Date(now - (18 - pointIndex) * 5 * 60000)
      };
    })
  );
  await GpsLog.insertMany(gpsLogs);

  await Alert.insertMany([
    {
      type: "overspeed",
      severity: "high",
      message: `${vehicles[0].vehicleNumber} exceeded 80 km/h near City Center`,
      vehicle: vehicles[0]._id,
      driver: vehicles[0].assignedDriver,
      location: vehicles[0].currentLocation
    },
    {
      type: "idle",
      severity: "medium",
      message: `${vehicles[1].vehicleNumber} idle for more than 20 minutes`,
      vehicle: vehicles[1]._id,
      driver: vehicles[1].assignedDriver,
      location: vehicles[1].currentLocation
    },
    {
      type: "offline",
      severity: "critical",
      message: `${vehicles[2].vehicleNumber} GPS device is offline`,
      vehicle: vehicles[2]._id,
      driver: vehicles[2].assignedDriver,
      location: vehicles[2].currentLocation
    },
    {
      type: "geofence",
      severity: "high",
      message: `${vehicles[3].vehicleNumber} exited assigned delivery zone`,
      vehicle: vehicles[3]._id,
      driver: vehicles[3].assignedDriver,
      location: vehicles[3].currentLocation
    },
    {
      type: "ignition_on",
      severity: "low",
      message: `${vehicles[4].vehicleNumber} ignition switched on`,
      vehicle: vehicles[4]._id,
      driver: vehicles[4].assignedDriver,
      location: vehicles[4].currentLocation,
      acknowledged: true,
      acknowledgedBy: users[1]._id,
      acknowledgedAt: new Date()
    },
    {
      type: "ignition_off",
      severity: "low",
      message: `${vehicles[5].vehicleNumber} ignition switched off`,
      vehicle: vehicles[5]._id,
      driver: vehicles[5].assignedDriver,
      location: vehicles[5].currentLocation
    }
  ]);

  await ActivityLog.insertMany([
    {
      actor: users[0]._id,
      action: "seed_demo_data",
      entity: "system",
      metadata: {
        users: users.length,
        drivers: drivers.length,
        vehicles: vehicles.length,
        trips: trips.length,
        gpsLogs: gpsLogs.length
      }
    },
    {
      actor: users[1]._id,
      action: "created_trip",
      entity: "trip",
      entityId: trips[0]._id.toString(),
      metadata: { vehicle: vehicles[0].vehicleNumber }
    },
    {
      actor: users[1]._id,
      action: "acknowledged_alert",
      entity: "alert",
      metadata: { type: "ignition_on" }
    }
  ]);

  console.log("Dummy data seeded for all collections");
  console.log("Admin login: admin@fleetpro.local / Admin@12345");
  console.log("Manager login: manager@fleetpro.local / Manager@12345");
  console.log("Viewer login: viewer@fleetpro.local / Viewer@12345");
};

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

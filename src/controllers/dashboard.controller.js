import { Alert } from "../models/Alert.js";
import { Driver } from "../models/Driver.js";
import { Trip } from "../models/Trip.js";
import { Vehicle } from "../models/Vehicle.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (_req, res) => {
  const [totalVehicles, activeVehicles, offlineVehicles, totalDrivers, liveTrips, alertsCount, recentTrips, vehicles] =
    await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: { $in: ["active", "idle"] } }),
      Vehicle.countDocuments({ status: "offline" }),
      Driver.countDocuments(),
      Trip.countDocuments({ status: "active" }),
      Alert.countDocuments({ acknowledged: false }),
      Trip.find().sort({ createdAt: -1 }).limit(6).populate("vehicle driver"),
      Vehicle.find().limit(8).populate("assignedDriver")
    ]);

  const activity = await Vehicle.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { name: "$_id", value: "$count", _id: 0 } }
  ]);

  res.json({
    stats: { totalVehicles, activeVehicles, offlineVehicles, totalDrivers, liveTrips, alertsCount },
    activity,
    recentTrips,
    vehicles
  });
});

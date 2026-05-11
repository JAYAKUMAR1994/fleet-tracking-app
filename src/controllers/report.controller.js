import { Parser } from "json2csv";
import { Driver } from "../models/Driver.js";
import { Trip } from "../models/Trip.js";
import { Vehicle } from "../models/Vehicle.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReports = asyncHandler(async (_req, res) => {
  const [distanceByVehicle, driverStatus, dailyTrips] = await Promise.all([
    Trip.aggregate([
      { $group: { _id: "$vehicle", distanceKm: { $sum: "$distanceKm" }, trips: { $sum: 1 } } },
      { $lookup: { from: "vehicles", localField: "_id", foreignField: "_id", as: "vehicle" } },
      { $unwind: "$vehicle" },
      { $project: { vehicleNumber: "$vehicle.vehicleNumber", distanceKm: 1, trips: 1, _id: 0 } }
    ]),
    Driver.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Trip.aggregate([
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$startTime" } }, count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
      { $limit: 14 }
    ]),
    Vehicle.countDocuments()
  ]);

  res.json({ distanceByVehicle, driverStatus, dailyTrips });
});

export const exportTrips = asyncHandler(async (_req, res) => {
  const trips = await Trip.find().populate("vehicle driver").lean();
  const rows = trips.map((trip) => ({
    vehicle: trip.vehicle?.vehicleNumber,
    driver: trip.driver?.name,
    startTime: trip.startTime,
    endTime: trip.endTime,
    distanceKm: trip.distanceKm,
    durationMinutes: trip.durationMinutes,
    status: trip.status
  }));
  const csv = new Parser().parse(rows);
  res.header("Content-Type", "text/csv");
  res.attachment("trip-report.csv");
  res.send(csv);
});

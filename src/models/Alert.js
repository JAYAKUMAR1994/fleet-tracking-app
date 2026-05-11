import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["overspeed", "idle", "offline", "geofence", "ignition_on", "ignition_off"],
      required: true
    },
    severity: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    message: { type: String, required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    location: {
      lat: Number,
      lng: Number
    },
    acknowledged: { type: Boolean, default: false },
    acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    acknowledgedAt: Date
  },
  { timestamps: true }
);

export const Alert = mongoose.model("Alert", alertSchema);

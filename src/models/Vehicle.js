import mongoose from "mongoose";

const pointSchema = new mongoose.Schema(
  {
    lat: Number,
    lng: Number,
    speed: { type: Number, default: 0 },
    heading: { type: Number, default: 0 },
    updatedAt: Date
  },
  { _id: false }
);

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: ["truck", "van", "car", "bus", "bike"], required: true },
    gpsDeviceId: { type: String, required: true, unique: true, trim: true },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    status: { type: String, enum: ["active", "idle", "offline", "maintenance"], default: "offline" },
    ignition: { type: Boolean, default: false },
    odometerKm: { type: Number, default: 0 },
    currentLocation: pointSchema
  },
  { timestamps: true }
);

export const Vehicle = mongoose.model("Vehicle", vehicleSchema);

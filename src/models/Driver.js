import mongoose from "mongoose";

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    licenseNumber: { type: String, required: true, unique: true, trim: true },
    assignedVehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
    status: { type: String, enum: ["available", "on_trip", "inactive"], default: "available" },
    address: String
  },
  { timestamps: true }
);

export const Driver = mongoose.model("Driver", driverSchema);

import mongoose from "mongoose";

const tripPointSchema = new mongoose.Schema(
  {
    lat: Number,
    lng: Number,
    speed: Number,
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    startTime: { type: Date, required: true },
    endTime: Date,
    distanceKm: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 0 },
    status: { type: String, enum: ["scheduled", "active", "completed", "cancelled"], default: "active" },
    origin: String,
    destination: String,
    routeHistory: [tripPointSchema]
  },
  { timestamps: true }
);

export const Trip = mongoose.model("Trip", tripSchema);

import mongoose from "mongoose";

const gpsLogSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
    gpsDeviceId: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number, default: 0 },
    ignition: { type: Boolean, default: false },
    recordedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

gpsLogSchema.index({ vehicle: 1, recordedAt: -1 });

export const GpsLog = mongoose.model("GpsLog", gpsLogSchema);

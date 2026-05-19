import mongoose from "mongoose";

const systemConfigSchema = new mongoose.Schema({
  minPointsForPickup: {
    type: Number,
    required: true,
    default: 100
  },
  pickupScheduleDays: {
    type: Number,
    required: true,
    default: 7  // Number of days in advance that pickups can be scheduled
  },
  maxPickupsPerDay: {
    type: Number,
    required: true,
    default: 10
  },
  operatingHours: {
    start: {
      type: String,
      default: "09:00"
    },
    end: {
      type: String,
      default: "17:00"
    }
  },
  pointsExpiryDays: {
    type: Number,
    default: 365  // Points expire after 1 year
  },
  verificationRequired: {
    type: Boolean,
    default: true  // Whether collections require verification before points are awarded
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

export const SystemConfig = mongoose.model("SystemConfig", systemConfigSchema);
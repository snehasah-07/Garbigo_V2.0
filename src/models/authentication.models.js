import mongoose from "mongoose";

const tokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    type: {
      type: String,
      enum: ["refresh", "reset", "verification"],
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    isUsed: {
      type: Boolean,
      default: false,
      index: true,
    },
    usedAt: Date,
    device: String,
    ipAddress: String,
  },
  { timestamps: true }
);

// TTL index to auto-delete on expiry
tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Helpful query patterns
tokenSchema.index({ user: 1, type: 1, createdAt: -1 });

export const Token = mongoose.model("Token", tokenSchema);
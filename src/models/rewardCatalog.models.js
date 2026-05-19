import mongoose from "mongoose";

const rewardCatalogSchema = new mongoose.Schema(
  {
    rewardId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Reward id must be a URL-safe slug"],
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    points: {
      type: Number,
      required: true,
      min: 1,
    },
    icon: {
      type: String,
      trim: true,
      default: "gift",
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    fulfillment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

rewardCatalogSchema.index({ isActive: 1, sortOrder: 1, points: 1 });

export const RewardCatalog = mongoose.model("RewardCatalog", rewardCatalogSchema);

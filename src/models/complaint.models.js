import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    relatedPickup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PickupRequest",
    },
    category: {
      type: String,
      enum: ["missed_pickup", "overflowing_bin", "illegal_dumping", "worker_issue", "billing", "other"],
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
      index: true,
    },
    status: {
      type: String,
      enum: ["open", "assigned", "started", "in-progress", "completed", "resolved", "rejected"],
      default: "open",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        default: [85.324, 27.7172],
      },
      address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
      },
    },
    slaDueAt: {
      type: Date,
      index: true,
    },
    resolution: {
      notes: String,
      resolvedAt: Date,
      resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
    attachments: [
      {
        url: String,
        publicId: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

complaintSchema.index({ location: "2dsphere" });
complaintSchema.index({ status: 1, priority: 1, createdAt: -1 });

export const Complaint = mongoose.model("Complaint", complaintSchema);

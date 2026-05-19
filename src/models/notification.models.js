import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    channel: {
      type: String,
      enum: ["in-app", "email", "sms", "push"],
      default: "in-app",
      index: true,
    },
    type: {
      type: String,
      enum: [
        "auth",
        "pickup",
        "assignment",
        "reminder",
        "delay",
        "arrival",
        "complaint",
        "reward",
        "system",
      ],
      default: "system",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      trim: true,
    },
    entity: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "entityType",
    },
    readAt: Date,
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

export const Notification = mongoose.model("Notification", notificationSchema);

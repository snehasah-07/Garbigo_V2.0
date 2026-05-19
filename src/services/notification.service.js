import { Notification } from "../models/notification.models.js";

export const createNotification = async ({
  recipient,
  actor,
  channel = "in-app",
  type = "system",
  title,
  message,
  entityType,
  entity,
  metadata = {},
}) => {
  if (!recipient || !title || !message) return null;

  try {
    return await Notification.create({
      recipient,
      actor,
      channel,
      type,
      title,
      message,
      entityType,
      entity,
      metadata,
    });
  } catch (error) {
    console.error("[Notification] Could not create notification:", error.message);
    return null;
  }
};

export const notifyMany = async (notifications = []) => {
  const tasks = notifications.map((notification) => createNotification(notification));
  return Promise.all(tasks);
};

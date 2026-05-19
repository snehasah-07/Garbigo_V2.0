import { Router } from "express";
import mongoose from "mongoose";
import userRoutes from "../modules/users/user.routes.js";
import rewardsRoutes from "../modules/rewards/rewards.routes.js";
import pickupRoutes from "../modules/pickups/pickup.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import complaintRoutes from "../modules/complaints/complaint.routes.js";
import notificationRoutes from "../modules/notifications/notification.routes.js";
import activityRoutes from "../modules/activities/activity.routes.js";
import { getCloudinaryStatus } from "../utils/cloudinary.js";
import { getEmailStatus } from "../services/email.service.js";
import { env } from "../config/env.js";

const router = Router();

router.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is running successfully",
        timestamp: new Date().toISOString(),
        port: env.port,
        database: {
            connected: mongoose.connection.readyState === 1,
            host: mongoose.connection.host,
            name: mongoose.connection.name,
        },
        cloudinary: getCloudinaryStatus(),
        email: getEmailStatus(),
    });
});

router.use("/v1/users", userRoutes);
router.use("/v1/rewards", rewardsRoutes);
router.use("/v1/pickups", pickupRoutes);
router.use("/v1/complaints", complaintRoutes);
router.use("/v1/notifications", notificationRoutes);
router.use("/v1/activities", activityRoutes);
router.use("/v1/admin", adminRoutes);

router.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API route ${req.originalUrl} not found`,
    });
});

export default router;

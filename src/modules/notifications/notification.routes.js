import { Router } from "express";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import {
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notification.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
  .get(listMyNotifications);

router.route("/read-all")
  .patch(markAllNotificationsRead);

router.route("/:id/read")
  .patch(markNotificationRead);

export default router;

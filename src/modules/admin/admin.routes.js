import { Router } from "express";
import {
  deactivateUser,
  getAdminOverview,
  getUserDetails,
  listAdmins,
  listUsers,
} from "./admin.controller.js";
import { requireRoles, verifyJWT } from "../../middlewares/auth.middleware.js";
import { USER_ROLES } from "../../config/roles.js";

const router = Router();

router.use(verifyJWT, requireRoles(USER_ROLES.ADMIN));

router.get("/overview", getAdminOverview);
router.get("/users", listUsers);
router.get("/admins", listAdmins);
router.get("/users/:id", getUserDetails);
router.delete("/users/:id", deactivateUser);

export default router;

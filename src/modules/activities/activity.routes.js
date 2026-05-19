import { Router } from "express";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import { listActivities } from "./activity.controller.js";

const router = Router();

router.use(verifyJWT);

router.get("/", listActivities);

export default router;

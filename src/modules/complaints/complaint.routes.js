import { Router } from "express";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import {
  createComplaint,
  listComplaints,
  updateComplaint,
} from "./complaint.controller.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
  .get(listComplaints)
  .post(createComplaint);

router.route("/:id")
  .patch(updateComplaint);

export default router;

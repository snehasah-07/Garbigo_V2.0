import { Router } from "express";
import {
    assignPickupRequest,
    completePickupWithProof,
    createPickupRequest,
    getPickupRequest,
    listPickupRequests,
    updatePickupStatus,
} from "./pickup.controller.js";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
    .get(listPickupRequests)
    .post(createPickupRequest);

router.route("/:id")
    .get(getPickupRequest);

router.route("/:id/status")
    .patch(updatePickupStatus);

router.route("/:id/assign")
    .patch(assignPickupRequest);

router.route("/:id/proof")
    .post(upload.array("proofImages", 4), completePickupWithProof);

export default router;

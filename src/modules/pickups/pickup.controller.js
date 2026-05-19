import mongoose from "mongoose";
import { PickupRequest } from "../../models/pickupRequest.models.js";
import { PointTransaction } from "../../models/pointTransaction.models.js";
import { User } from "../../models/user.models.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { USER_ROLES } from "../../config/roles.js";
import { logActivity } from "../../services/activity.service.js";
import { createNotification } from "../../services/notification.service.js";
import { sendPickupCreatedNotification, sendPickupStatusNotification } from "../../services/email.service.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";

const PICKUP_STATUSES = ["pending", "approved", "scheduled", "in-progress", "completed", "missed", "cancelled", "rejected"];
const PICKUP_REWARD_POINTS = 10;

const LOCATION_COORDINATES = {
    "new baneshwor": [85.3420, 27.6905],
    koteshwor: [85.3497, 27.6780],
    tinkune: [85.3490, 27.6862],
    chabahil: [85.3456, 27.7167],
    lazimpat: [85.3190, 27.7215],
    maharajgunj: [85.3303, 27.7393],
    balaju: [85.3022, 27.7354],
    kalanki: [85.2816, 27.6934],
    thapathali: [85.3157, 27.6907],
};

const asObjectId = (id, label = "id") => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, `Invalid ${label}`);
    }
    return new mongoose.Types.ObjectId(id);
};

const getAddress = (body) => ({
    street: body.street || body.address || body.location || "Address not provided",
    city: body.city || "Kathmandu",
    state: body.state || body.province || "Bagmati",
    zipCode: body.zipCode || body.postalCode || "44600",
    additionalInfo: body.additionalInfo || body.specialInstructions || "",
});

const getCoordinates = (body) => {
    const longitude = Number(body.longitude ?? body.lng ?? 85.324);
    const latitude = Number(body.latitude ?? body.lat ?? 27.7172);
    const locationName = String(body.street || body.address || body.location || "").trim().toLowerCase();

    if (!Number.isFinite(Number(body.longitude ?? body.lng)) && !Number.isFinite(Number(body.latitude ?? body.lat))) {
        const knownCoordinates = LOCATION_COORDINATES[locationName];
        if (knownCoordinates) return knownCoordinates;
    }

    return [
        Number.isFinite(longitude) ? longitude : 85.324,
        Number.isFinite(latitude) ? latitude : 27.7172,
    ];
};

const getSizeFromWeight = (weight) => {
    const numericWeight = Number(weight);
    if (!Number.isFinite(numericWeight)) return "small";
    if (numericWeight >= 25) return "large";
    if (numericWeight >= 10) return "medium";
    return "small";
};

const getEstimatedWeight = (weight) => {
    const numericWeight = Number(weight);
    return Number.isFinite(numericWeight) && numericWeight >= 0 ? numericWeight : undefined;
};

const canReadPickup = (pickup, user) => {
    if (user.role === USER_ROLES.ADMIN) return true;
    if (user.role === USER_ROLES.COLLECTOR) {
        const assignedToCollector = pickup.assignedDriver?._id?.equals?.(user._id) || pickup.assignedDriver?.equals?.(user._id);
        return assignedToCollector;
    }
    return pickup.requestor._id?.equals?.(user._id) || pickup.requestor?.equals?.(user._id);
};

const getPickupQueryForRole = (user) => {
    if (user.role === USER_ROLES.ADMIN) return {};
    if (user.role === USER_ROLES.COLLECTOR) {
        return { assignedDriver: user._id };
    }
    return { requestor: user._id };
};

const populatePickup = (query) =>
    query.populate("requestor", "username fullName email phone role")
        .populate("assignedDriver", "username fullName email phone role");

const awardPickupPoints = async (pickup, issuedBy) => {
    const existing = await PointTransaction.findOne({
        user: pickup.requestor,
        source: "pickup",
        referenceId: pickup._id,
        referenceModel: "PickupRequest",
        type: "earned",
    });

    if (existing) return existing;

    const points = PICKUP_REWARD_POINTS;
    const previous = await PointTransaction.findOne({ user: pickup.requestor }).sort({ createdAt: -1, _id: -1 });
    const balanceAfter = Number(previous?.balanceAfter || 0) + points;

    return PointTransaction.create({
        user: pickup.requestor,
        type: "earned",
        points,
        balanceAfter,
        source: "pickup",
        description: "10 points earned for completed pickup",
        referenceId: pickup._id,
        referenceModel: "PickupRequest",
        issuedBy,
        metadata: { pickupRewardPoints: points },
    });
};

const notifyPickupRequestor = (pickup, actor, title, message, type = "pickup") =>
    createNotification({
        recipient: pickup.requestor,
        actor,
        type,
        title,
        message,
        entityType: "PickupRequest",
        entity: pickup._id,
        metadata: { status: pickup.status },
    });

export const createPickupRequest = asyncHandler(async (req, res) => {
    const {
        scheduledDate,
        scheduledTimeSlot,
        wasteType,
        wasteDetails,
        estimatedSize,
        estimatedWeight,
    } = req.body;

    if (!scheduledDate) throw new ApiError(400, "Scheduled date is required");
    if (!scheduledTimeSlot) throw new ApiError(400, "Scheduled time slot is required");

    const pickup = await PickupRequest.create({
        requestor: req.user._id,
        pointsToRedeem: PICKUP_REWARD_POINTS,
        pickupLocation: {
            type: "Point",
            coordinates: getCoordinates(req.body),
            address: getAddress(req.body),
        },
        scheduledDate,
        scheduledTimeSlot,
        wasteDetails: wasteDetails || wasteType || "General waste pickup",
        wasteType: wasteType || "general",
        estimatedSize: estimatedSize || getSizeFromWeight(estimatedWeight),
        estimatedWeight: getEstimatedWeight(estimatedWeight),
        status: "pending",
    });

    await logActivity({
        actor: req.user._id,
        actorRole: req.user.role,
        action: "pickup.created",
        entityType: "PickupRequest",
        entity: pickup._id,
        message: `${req.user.username} created a pickup request`,
        metadata: { status: pickup.status },
    });

    await notifyPickupRequestor(
        pickup,
        req.user._id,
        "Pickup request created",
        "Your pickup request was created and is waiting for admin collector assignment."
    );

    const admins = await User.find({ role: USER_ROLES.ADMIN, isActive: true }).select("_id");
    await Promise.all(admins.map((admin) => createNotification({
        recipient: admin._id,
        actor: req.user._id,
        type: "pickup",
        title: "Pickup needs assignment",
        message: `${req.user.username} created a pickup request that needs collector assignment.`,
        entityType: "PickupRequest",
        entity: pickup._id,
        metadata: { status: pickup.status },
    })));

    sendPickupCreatedNotification({ user: req.user, pickup }).catch((error) => {
        console.error("[Email] Pickup created notification failed:", error.message);
    });

    const hydrated = await populatePickup(PickupRequest.findById(pickup._id));
    res.status(201).json({ success: true, data: hydrated, message: "Pickup request created" });
});

export const listPickupRequests = asyncHandler(async (req, res) => {
    const query = getPickupQueryForRole(req.user);
    const { status } = req.query;

    if (status && PICKUP_STATUSES.includes(status)) {
        query.status = status;
    }

    const pickups = await populatePickup(
        PickupRequest.find(query).sort({ createdAt: -1 }).limit(100)
    );

    res.json({ success: true, data: pickups });
});

export const getPickupRequest = asyncHandler(async (req, res) => {
    const pickup = await populatePickup(PickupRequest.findById(asObjectId(req.params.id)));
    if (!pickup) throw new ApiError(404, "Pickup request not found");
    if (!canReadPickup(pickup, req.user)) throw new ApiError(403, "You cannot access this pickup request");

    res.json({ success: true, data: pickup });
});

export const updatePickupStatus = asyncHandler(async (req, res) => {
    const pickup = await PickupRequest.findById(asObjectId(req.params.id));
    if (!pickup) throw new ApiError(404, "Pickup request not found");

    const { status, notes, rejectionReason, cancellationReason } = req.body;
    if (!PICKUP_STATUSES.includes(status)) throw new ApiError(400, "Invalid pickup status");

    if (req.user.role === USER_ROLES.USER) {
        if (!pickup.requestor.equals(req.user._id)) throw new ApiError(403, "You can only update your own requests");
        if (status !== "cancelled") throw new ApiError(403, "Users can only cancel pickup requests");
        if (!["pending", "approved", "scheduled"].includes(pickup.status)) {
            throw new ApiError(400, "This request can no longer be cancelled");
        }
        pickup.cancellationReason = cancellationReason || notes || "Cancelled by user";
    }

    if (req.user.role === USER_ROLES.COLLECTOR) {
        const assignedToMe = pickup.assignedDriver?.equals(req.user._id);
        if (!assignedToMe) {
            throw new ApiError(403, "Collectors can only update pickups assigned to them");
        }

        if (!["scheduled", "in-progress", "completed", "missed"].includes(status)) {
            throw new ApiError(403, "Collectors can only schedule, start, complete, or report missed pickups");
        }
    }

    if (req.user.role === USER_ROLES.ADMIN && status === "rejected") {
        pickup.rejectionReason = rejectionReason || notes || "Rejected by admin";
    }

    pickup.status = status;
    if (status === "completed") {
        pickup.pointsToRedeem = PICKUP_REWARD_POINTS;
        pickup.completionDetails = {
            ...pickup.completionDetails,
            completionTime: new Date(),
            notes: notes || pickup.completionDetails?.notes,
        };
    }
    if (status === "missed") {
        pickup.missedReason = req.body.missedReason || notes || "Reported missed by collector";
    }

    await pickup.save();

    if (status === "completed") {
        await awardPickupPoints(pickup, req.user._id);
    }

    await logActivity({
        actor: req.user._id,
        actorRole: req.user.role,
        action: "pickup.status_changed",
        entityType: "PickupRequest",
        entity: pickup._id,
        message: `Pickup request marked ${status}`,
        metadata: { status },
    });

    const requestor = await User.findById(pickup.requestor).select("email username fullName");
    if (requestor) {
        await notifyPickupRequestor(
            pickup,
            req.user._id,
            `Pickup ${status}`,
            `Your pickup request is now ${status}.`
        );

        sendPickupStatusNotification({ user: requestor, pickup, status }).catch((error) => {
            console.error("[Email] Pickup status notification failed:", error.message);
        });
    }

    const hydrated = await populatePickup(PickupRequest.findById(pickup._id));
    res.json({ success: true, data: hydrated, message: `Pickup request marked ${status}` });
});

export const assignPickupRequest = asyncHandler(async (req, res) => {
    if (req.user.role !== USER_ROLES.ADMIN) {
        throw new ApiError(403, "Only admins can assign pickup requests");
    }

    const pickup = await PickupRequest.findById(asObjectId(req.params.id));
    if (!pickup) throw new ApiError(404, "Pickup request not found");
    if (["completed", "missed", "cancelled", "rejected"].includes(pickup.status)) {
        throw new ApiError(400, `Cannot assign a ${pickup.status} pickup`);
    }

    const collector = await User.findOne({
        _id: asObjectId(req.body.collectorId, "collector id"),
        role: USER_ROLES.COLLECTOR,
        isActive: true,
    });
    if (!collector) throw new ApiError(404, "Collector not found");

    if (req.body.status && !["approved", "scheduled", "in-progress"].includes(req.body.status)) {
        throw new ApiError(400, "Assigned pickups must be approved, scheduled, or in-progress");
    }

    const previousCollectorId = pickup.assignedDriver ? String(pickup.assignedDriver) : null;
    const nextStatus = req.body.status || (["pending", "approved"].includes(pickup.status) ? "scheduled" : pickup.status);

    pickup.assignedDriver = collector._id;
    pickup.assignedTime = new Date();
    pickup.status = nextStatus;
    await pickup.save();

    await logActivity({
        actor: req.user._id,
        actorRole: req.user.role,
        action: "pickup.assigned",
        entityType: "PickupRequest",
        entity: pickup._id,
        message: previousCollectorId && previousCollectorId !== String(collector._id)
            ? `Pickup reassigned to ${collector.username}`
            : `Pickup assigned to ${collector.username}`,
        metadata: { collectorId: collector._id, previousCollectorId, status: pickup.status },
    });

    const requestor = await User.findById(pickup.requestor).select("email username fullName");
    if (previousCollectorId && previousCollectorId !== String(collector._id)) {
        await createNotification({
            recipient: previousCollectorId,
            actor: req.user._id,
            type: "assignment",
            title: "Pickup reassigned",
            message: "A pickup previously assigned to you was reassigned by admin.",
            entityType: "PickupRequest",
            entity: pickup._id,
            metadata: { status: pickup.status, newCollectorId: collector._id },
        });
    }

    if (requestor) {
        await notifyPickupRequestor(
            pickup,
            req.user._id,
            previousCollectorId && previousCollectorId !== String(collector._id) ? "Collector reassigned" : "Collector assigned",
            `Your pickup request was assigned to ${collector.fullName || collector.username}.`,
            "assignment"
        );

        sendPickupStatusNotification({ user: requestor, pickup, status: pickup.status }).catch((error) => {
            console.error("[Email] Pickup assignment notification failed:", error.message);
        });
    }

    await createNotification({
        recipient: collector._id,
        actor: req.user._id,
        type: "assignment",
        title: previousCollectorId && previousCollectorId !== String(collector._id) ? "Pickup reassigned to you" : "Pickup assigned",
        message: `You have been assigned a pickup${requestor ? ` for ${requestor.fullName || requestor.username}` : ""}.`,
        entityType: "PickupRequest",
        entity: pickup._id,
        metadata: { status: pickup.status },
    });

    const hydrated = await populatePickup(PickupRequest.findById(pickup._id));
    res.json({ success: true, data: hydrated, message: "Pickup request assigned" });
});

export const completePickupWithProof = asyncHandler(async (req, res) => {
    const pickup = await PickupRequest.findById(asObjectId(req.params.id));
    if (!pickup) throw new ApiError(404, "Pickup request not found");

    const assignedToMe = pickup.assignedDriver?.equals(req.user._id);
    if (req.user.role !== USER_ROLES.ADMIN && !assignedToMe) {
        throw new ApiError(403, "Only the assigned collector or an admin can complete this pickup");
    }

    const proofImages = [];
    const files = req.files || [];
    for (const file of files) {
        const uploaded = await uploadOnCloudinary(file.path, "garbigo/pickup-proof");
        proofImages.push({ url: uploaded.secure_url, publicId: uploaded.public_id });
    }

    if (req.body.proofImageUrl) {
        proofImages.push({ url: req.body.proofImageUrl, publicId: req.body.proofImagePublicId || "" });
    }

    pickup.status = "completed";
    pickup.pointsToRedeem = PICKUP_REWARD_POINTS;
    pickup.completionDetails = {
        ...pickup.completionDetails,
        completionTime: new Date(),
        notes: req.body.notes || pickup.completionDetails?.notes || "Completed with proof",
        proofImages: [
            ...(pickup.completionDetails?.proofImages || []),
            ...proofImages,
        ],
        images: [
            ...(pickup.completionDetails?.images || []),
            ...proofImages.map((image) => image.url),
        ],
    };

    await pickup.save();
    await awardPickupPoints(pickup, req.user._id);

    await logActivity({
        actor: req.user._id,
        actorRole: req.user.role,
        action: "pickup.completed_with_proof",
        entityType: "PickupRequest",
        entity: pickup._id,
        message: "Pickup completed with verification proof",
        metadata: { proofCount: proofImages.length },
    });

    const requestor = await User.findById(pickup.requestor).select("email username fullName");
    if (requestor) {
        await notifyPickupRequestor(
            pickup,
            req.user._id,
            "Pickup completed",
            "Your pickup was completed and proof-of-service was recorded."
        );

        sendPickupStatusNotification({ user: requestor, pickup, status: "completed" }).catch((error) => {
            console.error("[Email] Pickup completion notification failed:", error.message);
        });
    }

    const hydrated = await populatePickup(PickupRequest.findById(pickup._id));
    res.json({ success: true, data: hydrated, message: "Pickup completed with proof" });
});

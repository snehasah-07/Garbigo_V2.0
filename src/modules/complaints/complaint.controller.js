import mongoose from "mongoose";
import { Complaint } from "../../models/complaint.models.js";
import { User } from "../../models/user.models.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { USER_ROLES } from "../../config/roles.js";
import { logActivity } from "../../services/activity.service.js";
import { createNotification } from "../../services/notification.service.js";
import { sendComplaintNotification } from "../../services/email.service.js";

const COMPLAINT_STATUSES = ["open", "assigned", "started", "in-progress", "completed", "resolved", "rejected"];
const COMPLAINT_PRIORITIES = ["low", "medium", "high", "urgent"];
const COMPLAINT_CATEGORIES = ["missed_pickup", "overflowing_bin", "illegal_dumping", "worker_issue", "billing", "other"];

const asObjectId = (id, label = "id") => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, `Invalid ${label}`);
  return new mongoose.Types.ObjectId(id);
};

const getCoordinates = (body) => {
  const longitude = Number(body.longitude ?? body.lng ?? 85.324);
  const latitude = Number(body.latitude ?? body.lat ?? 27.7172);
  return [
    Number.isFinite(longitude) ? longitude : 85.324,
    Number.isFinite(latitude) ? latitude : 27.7172,
  ];
};

const getAddress = (body) => ({
  street: body.street || body.address || body.location || "",
  city: body.city || "Kathmandu",
  state: body.state || body.province || "Bagmati",
  zipCode: body.zipCode || body.postalCode || "44600",
});

const getComplaintQueryForRole = (user) => {
  if (user.role === USER_ROLES.ADMIN) return {};
  if (user.role === USER_ROLES.COLLECTOR) return { assignedTo: user._id };
  return { reporter: user._id };
};

const populateComplaint = (query) =>
  query
    .populate("reporter", "username fullName email phone role")
    .populate("assignedTo", "username fullName email phone role")
    .populate("relatedPickup", "status scheduledDate wasteDetails");

export const createComplaint = asyncHandler(async (req, res) => {
  const { category, title, description, priority = "medium", relatedPickup } = req.body;

  if (!COMPLAINT_CATEGORIES.includes(category)) throw new ApiError(400, "Invalid complaint category");
  if (!COMPLAINT_PRIORITIES.includes(priority)) throw new ApiError(400, "Invalid complaint priority");
  if (!title?.trim()) throw new ApiError(400, "Complaint title is required");
  if (!description?.trim()) throw new ApiError(400, "Complaint description is required");

  const slaHours = priority === "urgent" ? 12 : priority === "high" ? 24 : priority === "medium" ? 72 : 120;
  const complaint = await Complaint.create({
    reporter: req.user._id,
    relatedPickup: relatedPickup ? asObjectId(relatedPickup, "pickup id") : undefined,
    category,
    priority,
    title: title.trim(),
    description: description.trim(),
    location: {
      type: "Point",
      coordinates: getCoordinates(req.body),
      address: getAddress(req.body),
    },
    slaDueAt: new Date(Date.now() + slaHours * 60 * 60 * 1000),
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "complaint.created",
    entityType: "Complaint",
    entity: complaint._id,
    message: `${req.user.username} submitted a ${category.replace("_", " ")} complaint`,
    metadata: { priority },
  });

  const admins = await User.find({ role: USER_ROLES.ADMIN, isActive: true }).select("_id");
  await Promise.all(admins.map((admin) => createNotification({
    recipient: admin._id,
    actor: req.user._id,
    type: "complaint",
    title: "New complaint submitted",
    message: `${req.user.username} submitted: ${complaint.title}`,
    entityType: "Complaint",
    entity: complaint._id,
    metadata: { priority, category },
  })));

  sendComplaintNotification({
    user: req.user,
    complaint,
    subject: "Complaint received",
  }).catch((error) => {
    console.error("[Email] Complaint received notification failed:", error.message);
  });

  const hydrated = await populateComplaint(Complaint.findById(complaint._id));
  res.status(201).json({ success: true, data: hydrated, message: "Complaint submitted" });
});

export const listComplaints = asyncHandler(async (req, res) => {
  const query = getComplaintQueryForRole(req.user);
  if (req.query.status && COMPLAINT_STATUSES.includes(req.query.status)) query.status = req.query.status;
  if (req.query.priority && COMPLAINT_PRIORITIES.includes(req.query.priority)) query.priority = req.query.priority;

  const complaints = await populateComplaint(
    Complaint.find(query).sort({ createdAt: -1 }).limit(100)
  );

  res.json({ success: true, data: complaints });
});

export const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(asObjectId(req.params.id));
  if (!complaint) throw new ApiError(404, "Complaint not found");

  const isReporter = complaint.reporter.equals(req.user._id);
  const isAssignedCollector = complaint.assignedTo?.equals(req.user._id);
  const isAdmin = req.user.role === USER_ROLES.ADMIN;

  if (!isAdmin && !isAssignedCollector && !isReporter) {
    throw new ApiError(403, "You cannot update this complaint");
  }

  const { status, priority, assignedTo, resolutionNotes } = req.body;

  if (priority) {
    if (!isAdmin) throw new ApiError(403, "Only admins can change priority");
    if (!COMPLAINT_PRIORITIES.includes(priority)) throw new ApiError(400, "Invalid complaint priority");
    complaint.priority = priority;
  }

  if (assignedTo) {
    if (!isAdmin) throw new ApiError(403, "Only admins can assign complaints");
    const collector = await User.findOne({
      _id: asObjectId(assignedTo, "collector id"),
      role: USER_ROLES.COLLECTOR,
      isActive: true,
    });
    if (!collector) throw new ApiError(404, "Collector not found");
    complaint.assignedTo = collector._id;
    if (complaint.status === "open") complaint.status = "assigned";

    await createNotification({
      recipient: collector._id,
      actor: req.user._id,
      type: "complaint",
      title: "Complaint assigned",
      message: `A complaint has been assigned to you: ${complaint.title}`,
      entityType: "Complaint",
      entity: complaint._id,
    });
  }

  if (status) {
    if (!COMPLAINT_STATUSES.includes(status)) throw new ApiError(400, "Invalid complaint status");
    if (isReporter && status !== "resolved") throw new ApiError(403, "Citizens can only confirm resolution");
    if (req.user.role === USER_ROLES.COLLECTOR && !["started", "in-progress", "completed", "resolved", "rejected"].includes(status)) {
      throw new ApiError(403, "Collectors can only start, progress, complete, or reject assigned complaints");
    }
    complaint.status = status;

    if (["completed", "resolved"].includes(status)) {
      complaint.resolution = {
        notes: resolutionNotes || complaint.resolution?.notes || "Resolved",
        resolvedAt: new Date(),
        resolvedBy: req.user._id,
      };
    }
  }

  await complaint.save();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "complaint.updated",
    entityType: "Complaint",
    entity: complaint._id,
    message: `Complaint updated to ${complaint.status}`,
    metadata: { priority: complaint.priority, assignedTo: complaint.assignedTo },
  });

  await createNotification({
    recipient: complaint.reporter,
    actor: req.user._id,
    type: "complaint",
    title: "Complaint updated",
    message: `Your complaint "${complaint.title}" is now ${complaint.status}.`,
    entityType: "Complaint",
    entity: complaint._id,
    metadata: { status: complaint.status },
  });

  const reporter = await User.findById(complaint.reporter).select("email username fullName");
  if (reporter) {
    sendComplaintNotification({
      user: reporter,
      complaint,
      subject: "Complaint updated",
    }).catch((error) => {
      console.error("[Email] Complaint update notification failed:", error.message);
    });
  }

  const hydrated = await populateComplaint(Complaint.findById(complaint._id));
  res.json({ success: true, data: hydrated, message: "Complaint updated" });
});

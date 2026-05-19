import { ActivityLog } from "../../models/activityLog.models.js";
import { Complaint } from "../../models/complaint.models.js";
import { PickupRequest } from "../../models/pickupRequest.models.js";
import { USER_ROLES } from "../../config/roles.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

const getRoleScopedActivityQuery = async (user) => {
  if (user.role === USER_ROLES.ADMIN) {
    return {
      $or: [
        { actorRole: { $in: [USER_ROLES.ADMIN, "system"] } },
        { action: { $in: ["pickup.assigned", "complaint.updated"] } },
      ],
    };
  }

  if (user.role === USER_ROLES.COLLECTOR) {
    const [pickups, complaints] = await Promise.all([
      PickupRequest.find({ assignedDriver: user._id }).select("_id"),
      Complaint.find({ assignedTo: user._id }).select("_id"),
    ]);
    const entities = [
      user._id,
      ...pickups.map((pickup) => pickup._id),
      ...complaints.map((complaint) => complaint._id),
    ];

    return {
      $or: [
        { actor: user._id },
        { entity: { $in: entities } },
      ],
    };
  }

  const [pickups, complaints] = await Promise.all([
    PickupRequest.find({ requestor: user._id }).select("_id"),
    Complaint.find({ reporter: user._id }).select("_id"),
  ]);
  const entities = [
    user._id,
    ...pickups.map((pickup) => pickup._id),
    ...complaints.map((complaint) => complaint._id),
  ];

  return {
    $or: [
      { actor: user._id },
      { entity: { $in: entities } },
    ],
  };
};

export const listActivities = asyncHandler(async (req, res) => {
  const query = await getRoleScopedActivityQuery(req.user);
  const activities = await ActivityLog.find(query)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("actor", "username fullName role");

  res.json({ success: true, data: activities });
});

import { ActivityLog } from "../../models/activityLog.models.js";
import { Complaint } from "../../models/complaint.models.js";
import { PickupRequest } from "../../models/pickupRequest.models.js";
import { User } from "../../models/user.models.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import { USER_ROLES } from "../../config/roles.js";
import { logActivity } from "../../services/activity.service.js";
import { summarizePickupCarbonImpact } from "../../utils/carbonImpact.js";

export const getAdminOverview = asyncHandler(async (req, res) => {
    const [
        totalUsers,
        usersByRole,
        pickupsByStatus,
        recentPickups,
        recentActivities,
        activeCollectorsRaw,
        collectorWorkloads,
        complaintsByStatus,
        recentComplaints,
    ] = await Promise.all([
        User.countDocuments(),
        User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        PickupRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        PickupRequest.find()
            .sort({ createdAt: -1 })
            .limit(8)
            .populate("requestor", "username fullName email phone")
            .populate("assignedDriver", "username fullName email phone"),
        ActivityLog.find()
            .where({
                $or: [
                    { actorRole: { $in: [USER_ROLES.ADMIN, "system"] } },
                    { action: { $in: ["pickup.assigned", "complaint.updated", "admin.user_deactivated"] } },
                ],
            })
            .sort({ createdAt: -1 })
            .limit(12)
            .populate("actor", "username fullName role"),
        User.find({ role: "collector", isActive: true })
            .sort({ username: 1 })
            .select("username fullName email phone role isActive")
            .lean(),
        PickupRequest.aggregate([
            {
                $match: {
                    assignedDriver: { $ne: null },
                    status: { $in: ["scheduled", "in-progress"] },
                },
            },
            { $group: { _id: "$assignedDriver", activeJobs: { $sum: 1 } } },
        ]),
        Complaint.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        Complaint.find()
            .sort({ createdAt: -1 })
            .limit(8)
            .populate("reporter", "username fullName email phone")
            .populate("assignedTo", "username fullName email phone"),
    ]);

    const workloadMap = new Map(collectorWorkloads.map((item) => [String(item._id), item.activeJobs]));
    const activeCollectors = activeCollectorsRaw.map((collector) => ({
        ...collector,
        activeJobs: workloadMap.get(String(collector._id)) || 0,
    }));

    res.json({
        success: true,
        data: {
            totalUsers,
            usersByRole: Object.fromEntries(usersByRole.map((item) => [item._id, item.count])),
            pickupsByStatus: Object.fromEntries(pickupsByStatus.map((item) => [item._id, item.count])),
            recentPickups,
            recentActivities,
            activeCollectors,
            complaintsByStatus: Object.fromEntries(complaintsByStatus.map((item) => [item._id, item.count])),
            recentComplaints,
        },
    });
});

export const listUsers = asyncHandler(async (req, res) => {
    const query = { role: { $in: [USER_ROLES.USER, USER_ROLES.COLLECTOR] } };
    if ([USER_ROLES.USER, USER_ROLES.COLLECTOR].includes(req.query.role)) {
        query.role = req.query.role;
    }

    const users = await User.find(query)
        .sort({ createdAt: -1 })
        .limit(100)
        .select("-password -refreshToken");

    res.json({ success: true, data: users });
});

export const listAdmins = asyncHandler(async (req, res) => {
    const admins = await User.find({ role: USER_ROLES.ADMIN })
        .sort({ createdAt: -1 })
        .select("-password -refreshToken");

    res.json({ success: true, data: admins });
});

export const getUserDetails = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select("-password -refreshToken");
    if (!user) throw new ApiError(404, "User not found");

    const pickupQuery = user.role === USER_ROLES.COLLECTOR
        ? { assignedDriver: user._id }
        : { requestor: user._id };
    const complaintQuery = user.role === USER_ROLES.COLLECTOR
        ? { assignedTo: user._id }
        : { reporter: user._id };

    const [pickups, complaints] = await Promise.all([
        PickupRequest.find(pickupQuery)
            .sort({ createdAt: -1 })
            .limit(20)
            .populate("requestor", "username fullName email phone")
            .populate("assignedDriver", "username fullName email phone"),
        Complaint.find(complaintQuery)
            .sort({ createdAt: -1 })
            .limit(20)
            .populate("reporter", "username fullName email phone")
            .populate("assignedTo", "username fullName email phone"),
    ]);

    const pickupStats = pickups.reduce((acc, pickup) => {
        acc.total += 1;
        acc.byStatus[pickup.status] = (acc.byStatus[pickup.status] || 0) + 1;
        if (pickup.status === "completed") {
            acc.completed += 1;
            acc.completedWeightKg += Number(pickup.estimatedWeight || 0);
        }
        if (["scheduled", "in-progress"].includes(pickup.status)) acc.active += 1;
        return acc;
    }, { total: 0, completed: 0, active: 0, completedWeightKg: 0, byStatus: {} });

    const complaintStats = complaints.reduce((acc, complaint) => {
        acc.total += 1;
        acc.byStatus[complaint.status] = (acc.byStatus[complaint.status] || 0) + 1;
        if (!["completed", "resolved", "rejected"].includes(complaint.status)) acc.open += 1;
        return acc;
    }, { total: 0, open: 0, byStatus: {} });
    const pickupImpact = summarizePickupCarbonImpact(pickups);

    res.json({
        success: true,
        data: {
            user,
            personalInfo: {
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                phone: user.phone,
                address: user.address,
                avatar: user.avatar,
                role: user.role,
                isActive: user.isActive,
                createdAt: user.createdAt,
            },
            analytics: {
                pickups: {
                    ...pickupStats,
                    co2SavedKg: pickupImpact.co2SavedKg,
                    completedWeightKg: pickupImpact.completedWeightKg,
                },
                complaints: complaintStats,
            },
            pickups,
            complaints,
        },
    });
});

export const deactivateUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, "User not found");
    if (user.role === USER_ROLES.ADMIN) throw new ApiError(403, "Admin accounts cannot be deleted from this list");
    if (user._id.equals(req.user._id)) throw new ApiError(400, "You cannot delete your own account");

    user.isActive = false;
    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });

    await logActivity({
        actor: req.user._id,
        actorRole: req.user.role,
        action: "admin.user_deactivated",
        entityType: "User",
        entity: user._id,
        message: `${req.user.username} deactivated ${user.username}`,
        metadata: { role: user.role },
    });

    res.json({ success: true, data: user, message: "User deactivated" });
});

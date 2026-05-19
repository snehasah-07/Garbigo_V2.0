import mongoose from "mongoose";
import { PickupRequest } from "../../models/pickupRequest.models.js";
import { PointTransaction } from "../../models/pointTransaction.models.js";
import { RewardCatalog } from "../../models/rewardCatalog.models.js";
import { User } from "../../models/user.models.js";
import { ApiError } from "../../utils/ApiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { USER_ROLES } from "../../config/roles.js";
import { logActivity } from "../../services/activity.service.js";
import { createNotification } from "../../services/notification.service.js";
import { summarizePickupCarbonImpact } from "../../utils/carbonImpact.js";

export const REWARD_CATALOG = Object.freeze([
  {
    id: "eco-badge",
    title: "Eco Supporter Badge",
    category: "Starter",
    points: 10,
    icon: "badge",
    description: "A digital badge for completing a verified garbage pickup.",
    fulfillment: "Badge is saved to your reward history instantly",
  },
  {
    id: "tree-kit",
    title: "Tree Planting Kit",
    category: "Eco",
    points: 500,
    icon: "seedling",
    description: "Plant your own tree and support local reforestation.",
    fulfillment: "Pickup instructions are sent after redemption",
  },
  {
    id: "eco-products",
    title: "Eco-Friendly Products",
    category: "Eco",
    points: 300,
    icon: "leaf",
    description: "Sustainable home products made from recycled materials.",
    fulfillment: "Voucher code is saved after redemption",
  },
  {
    id: "vouchers",
    title: "Shopping Vouchers",
    category: "Shopping",
    points: 200,
    icon: "bag",
    description: "Discount vouchers for approved retail partners.",
    fulfillment: "Digital voucher",
  },
  {
    id: "restaurant",
    title: "Restaurant Discounts",
    category: "Shopping",
    points: 400,
    icon: "utensils",
    description: "Special discounts at partner restaurants.",
    fulfillment: "Digital voucher",
  },
  {
    id: "transport",
    title: "Transportation Credits",
    category: "Service",
    points: 600,
    icon: "route",
    description: "Transport or fuel credits for eco-friendly travel.",
    fulfillment: "Partner coupon is issued after redemption",
  },
  {
    id: "courses",
    title: "Online Courses",
    category: "Learning",
    points: 350,
    icon: "graduation",
    description: "Access sustainability and environmental courses.",
    fulfillment: "Enrollment link",
  },
  {
    id: "merchandise",
    title: "Exclusive Merchandise",
    category: "Premium",
    points: 800,
    icon: "gift",
    description: "Limited GARBIGO branded eco-friendly merchandise.",
    fulfillment: "Delivery instructions are sent after redemption",
  },
  {
    id: "vip",
    title: "VIP Experience",
    category: "Premium",
    points: 1500,
    icon: "star",
    description: "Priority support and premium services for one month.",
    fulfillment: "Premium benefit is activated after redemption",
  },
]);

const getLatestBalance = async (userId) => {
  const latest = await PointTransaction.findOne({ user: userId }).sort({ createdAt: -1, _id: -1 });
  return Number(latest?.balanceAfter || 0);
};

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(String(value || ""));

const toCatalogDTO = (reward, balance) => ({
  _id: reward._id,
  id: reward.rewardId,
  rewardId: reward.rewardId,
  title: reward.title,
  category: reward.category,
  points: reward.points,
  icon: reward.icon,
  description: reward.description,
  fulfillment: reward.fulfillment,
  isActive: reward.isActive,
  sortOrder: reward.sortOrder || 0,
  createdAt: reward.createdAt,
  updatedAt: reward.updatedAt,
  available: typeof balance === "number" ? balance >= reward.points : undefined,
});

const normalizeRewardCatalogPayload = (body = {}, partial = false) => {
  const payload = {};
  const rewardId = slugify(body.rewardId || body.id || (!partial ? body.title : ""));

  if (!partial || body.rewardId !== undefined || body.id !== undefined) {
    if (!rewardId) throw new ApiError(400, "Reward id or title is required");
    payload.rewardId = rewardId;
  }

  if (!partial || body.title !== undefined) {
    const title = String(body.title || "").trim();
    if (!title) throw new ApiError(400, "Reward title is required");
    payload.title = title;
  }

  if (!partial || body.category !== undefined) {
    const category = String(body.category || "").trim();
    if (!category) throw new ApiError(400, "Reward category is required");
    payload.category = category;
  }

  if (!partial || body.points !== undefined) {
    const points = Number(body.points);
    if (!Number.isFinite(points) || points < 1) {
      throw new ApiError(400, "Reward points must be at least 1");
    }
    payload.points = Math.round(points);
  }

  if (!partial || body.description !== undefined) {
    const description = String(body.description || "").trim();
    if (!description) throw new ApiError(400, "Reward description is required");
    payload.description = description;
  }

  if (!partial || body.fulfillment !== undefined) {
    const fulfillment = String(body.fulfillment || "").trim();
    if (!fulfillment) throw new ApiError(400, "Reward fulfillment details are required");
    payload.fulfillment = fulfillment;
  }

  if (body.icon !== undefined || !partial) {
    payload.icon = String(body.icon || "gift").trim() || "gift";
  }

  if (body.isActive !== undefined) {
    payload.isActive = Boolean(body.isActive);
  }

  if (body.sortOrder !== undefined) {
    const sortOrder = Number(body.sortOrder);
    payload.sortOrder = Number.isFinite(sortOrder) ? sortOrder : 0;
  }

  return payload;
};

const ensureRewardCatalog = async () => {
  const existingCount = await RewardCatalog.countDocuments();
  if (existingCount) return;

  await RewardCatalog.insertMany(
    REWARD_CATALOG.map((reward, index) => ({
      rewardId: reward.id,
      title: reward.title,
      category: reward.category,
      points: reward.points,
      icon: reward.icon,
      description: reward.description,
      fulfillment: reward.fulfillment,
      sortOrder: index + 1,
      isActive: true,
    })),
    { ordered: false }
  ).catch((error) => {
    if (error?.code !== 11000) throw error;
  });
};

const getCatalogItems = async ({ includeInactive = false } = {}) => {
  await ensureRewardCatalog();
  const query = includeInactive ? {} : { isActive: true };
  return RewardCatalog.find(query).sort({ sortOrder: 1, points: 1, title: 1 }).lean();
};

const findCatalogItem = async (id) => {
  await ensureRewardCatalog();
  const query = isObjectId(id) ? { _id: id } : { rewardId: slugify(id) };
  const reward = await RewardCatalog.findOne(query);
  if (!reward) throw new ApiError(404, "Reward catalog item not found");
  return reward;
};

const redemptionQuery = {
  type: "redeemed",
  source: "promotion",
};

const summarizeTransactions = (transactions) => {
  const totals = transactions.reduce(
    (acc, tx) => {
      const points = Number(tx.points || 0);
      if (["earned", "bonus"].includes(tx.type) || (tx.type === "adjustment" && points > 0)) {
        acc.earned += points;
      }
      if (tx.type === "redeemed" || points < 0) {
        acc.redeemed += Math.abs(points);
      }
      return acc;
    },
    { earned: 0, redeemed: 0 }
  );

  return totals;
};

const getTier = (balance) => {
  if (balance >= 1500) return { name: "Platinum", nextTier: null, nextTierIn: 0 };
  if (balance >= 750) return { name: "Gold", nextTier: "Platinum", nextTierIn: 1500 - balance };
  if (balance >= 300) return { name: "Silver", nextTier: "Gold", nextTierIn: 750 - balance };
  return { name: "Green Starter", nextTier: "Silver", nextTierIn: 300 - balance };
};

const buildRewardAccount = async (userId) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [transactions, completedPickups, monthlyCompleted, leaderboard, catalog] = await Promise.all([
    PointTransaction.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .populate("issuedBy", "username fullName role"),
    PickupRequest.find({ requestor: userId, status: "completed" }).select("estimatedWeight estimatedSize wasteType wasteDetails pointsToRedeem status createdAt"),
    PickupRequest.countDocuments({ requestor: userId, status: "completed", createdAt: { $gte: startOfMonth } }),
    getLeaderboardData(5),
    getCatalogItems(),
  ]);

  const balance = Number(transactions[0]?.balanceAfter || 0);
  const totals = summarizeTransactions(transactions);
  const impact = summarizePickupCarbonImpact(completedPickups);
  const monthlyGoal = 4;

  return {
    balance,
    tier: getTier(balance),
    totals,
    monthly: {
      completed: monthlyCompleted,
      goal: monthlyGoal,
      progress: Math.min(100, Math.round((monthlyCompleted / monthlyGoal) * 100)),
    },
    impact: {
      completedPickups: impact.completedPickups,
      co2SavedKg: impact.co2SavedKg,
      completedWeightKg: impact.completedWeightKg,
    },
    catalog: catalog.map((reward) => toCatalogDTO(reward, balance)),
    history: transactions,
    leaderboard,
  };
};

export const getLeaderboardData = async (limit = 10) => {
  const pipeline = [
    { $sort: { createdAt: 1, _id: 1 } },
    {
      $group: {
        _id: "$user",
        balance: { $last: "$balanceAfter" },
        lastUpdated: { $last: "$createdAt" },
      },
    },
    { $sort: { balance: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 0,
        userId: "$_id",
        points: "$balance",
        lastUpdated: 1,
        username: "$user.username",
        fullName: "$user.fullName",
        avatar: "$user.avatar.url",
      },
    },
  ];

  return PointTransaction.aggregate(pipeline);
};

export const getLeaderboard = asyncHandler(async (req, res) => {
  const results = await getLeaderboardData(10);
  res.json({ success: true, data: results });
});

export const getMyRewards = asyncHandler(async (req, res) => {
  const data = await buildRewardAccount(req.user._id);
  res.json({ success: true, data });
});

export const redeemReward = asyncHandler(async (req, res) => {
  if (req.user.role !== USER_ROLES.USER) {
    throw new ApiError(403, "Only residents can redeem rewards");
  }

  const rewardId = String(req.body.rewardId || "").trim();
  const reward = await RewardCatalog.findOne({
    isActive: true,
    $or: [
      ...(isObjectId(rewardId) ? [{ _id: rewardId }] : []),
      { rewardId: slugify(rewardId) },
    ],
  });
  if (!reward) throw new ApiError(404, "Reward not found or inactive");

  const balance = await getLatestBalance(req.user._id);
  if (balance < reward.points) {
    throw new ApiError(400, `You need ${reward.points - balance} more points to redeem this reward`);
  }

  const transaction = await PointTransaction.create({
    user: req.user._id,
    type: "redeemed",
    points: -reward.points,
    balanceAfter: balance - reward.points,
    source: "promotion",
    description: `Redeemed ${reward.title}`,
    referenceId: reward._id,
    referenceModel: "RewardCatalog",
    metadata: {
      catalogId: reward._id,
      rewardId: reward.rewardId,
      rewardTitle: reward.title,
      rewardCategory: reward.category,
      fulfillment: reward.fulfillment,
      status: "pending",
    },
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "reward.redeemed",
    entityType: "PointTransaction",
    entity: transaction._id,
    message: `${req.user.username} redeemed ${reward.title}`,
    metadata: { rewardId: reward.rewardId, points: reward.points },
  });

  await createNotification({
    recipient: req.user._id,
    actor: req.user._id,
    type: "reward",
    title: "Reward redeemed",
    message: `${reward.title} was redeemed for ${reward.points} points and sent for fulfillment. ${reward.fulfillment}.`,
    entityType: "PointTransaction",
    entity: transaction._id,
    metadata: { rewardId: reward.rewardId, status: "pending" },
  });

  const admins = await User.find({ role: USER_ROLES.ADMIN, isActive: true }).select("_id");
  await Promise.all(admins.map((admin) => createNotification({
    recipient: admin._id,
    actor: req.user._id,
    type: "reward",
    title: "New reward redemption",
    message: `${req.user.username} redeemed ${reward.title} for ${reward.points} points.`,
    entityType: "PointTransaction",
    entity: transaction._id,
    metadata: { rewardId: reward.rewardId, status: "pending" },
  })));

  res.status(201).json({
    success: true,
    data: {
      transaction,
      rewards: await buildRewardAccount(req.user._id),
    },
    message: "Reward redeemed",
  });
});

export const getAdminRewardsSummary = asyncHandler(async (req, res) => {
  await ensureRewardCatalog();

  const [catalog, catalogStatusCounts, redemptions, statusCounts, redeemedPoints] = await Promise.all([
    getCatalogItems(),
    RewardCatalog.aggregate([
      { $group: { _id: "$isActive", count: { $sum: 1 } } },
    ]),
    PointTransaction.find(redemptionQuery)
      .sort({ createdAt: -1, _id: -1 })
      .limit(100)
      .populate("user", "username fullName email phone avatar"),
    PointTransaction.aggregate([
      { $match: redemptionQuery },
      { $group: { _id: { $ifNull: ["$metadata.status", "pending"] }, count: { $sum: 1 } } },
    ]),
    PointTransaction.aggregate([
      { $match: redemptionQuery },
      { $group: { _id: null, points: { $sum: { $multiply: ["$points", -1] } }, count: { $sum: 1 } } },
    ]),
  ]);

  const statusTotals = Object.fromEntries(statusCounts.map((item) => [item._id || "pending", item.count]));
  const catalogTotals = Object.fromEntries(catalogStatusCounts.map((item) => [item._id ? "active" : "archived", item.count]));

  res.json({
    success: true,
    data: {
      catalog: catalog.map((reward) => toCatalogDTO(reward)),
      redemptions,
      totals: {
        catalogItems: catalogTotals.active || 0,
        activeCatalogItems: catalogTotals.active || 0,
        archivedCatalogItems: catalogTotals.archived || 0,
        redemptions: redeemedPoints[0]?.count || 0,
        redeemedPoints: redeemedPoints[0]?.points || 0,
        pending: statusTotals.pending || 0,
        processing: statusTotals.processing || 0,
        fulfilled: statusTotals.fulfilled || 0,
      },
    },
  });
});

export const createRewardCatalogItem = asyncHandler(async (req, res) => {
  const payload = normalizeRewardCatalogPayload(req.body);

  try {
    const reward = await RewardCatalog.create({
      ...payload,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    await logActivity({
      actor: req.user._id,
      actorRole: req.user.role,
      action: "reward.catalog_created",
      entityType: "RewardCatalog",
      entity: reward._id,
      message: `${req.user.username} added reward catalog item ${reward.title}`,
      metadata: { rewardId: reward.rewardId, points: reward.points },
    });

    res.status(201).json({ success: true, data: toCatalogDTO(reward), message: "Reward catalog item created" });
  } catch (error) {
    if (error?.code === 11000) throw new ApiError(409, "Reward id already exists");
    throw error;
  }
});

export const updateRewardCatalogItem = asyncHandler(async (req, res) => {
  const reward = await findCatalogItem(req.params.id);
  const payload = normalizeRewardCatalogPayload(req.body, true);

  Object.assign(reward, payload, { updatedBy: req.user._id });
  await reward.save();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "reward.catalog_updated",
    entityType: "RewardCatalog",
    entity: reward._id,
    message: `${req.user.username} updated reward catalog item ${reward.title}`,
    metadata: { rewardId: reward.rewardId, points: reward.points, isActive: reward.isActive },
  });

  res.json({ success: true, data: toCatalogDTO(reward), message: "Reward catalog item updated" });
});

export const deleteRewardCatalogItem = asyncHandler(async (req, res) => {
  const reward = await findCatalogItem(req.params.id);
  const redemptionCount = await PointTransaction.countDocuments({
    ...redemptionQuery,
    $or: [
      { referenceId: reward._id },
      { "metadata.catalogId": reward._id },
      { "metadata.rewardId": reward.rewardId },
    ],
  });

  reward.isActive = false;
  reward.updatedBy = req.user._id;
  await reward.save();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "reward.catalog_archived",
    entityType: "RewardCatalog",
    entity: reward._id,
    message: `${req.user.username} archived reward catalog item ${reward.title}`,
    metadata: { rewardId: reward.rewardId, redemptionCount },
  });

  res.json({
    success: true,
    data: { id: reward.rewardId, archived: true },
    message: "Reward archived and hidden from users",
  });
});

export const updateRewardRedemptionStatus = asyncHandler(async (req, res) => {
  const allowedStatuses = ["pending", "processing", "fulfilled"];
  const status = String(req.body.status || "").trim();
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, "Status must be pending, processing, or fulfilled");
  }

  const transaction = await PointTransaction.findOne({ _id: req.params.id, ...redemptionQuery }).populate("user", "username fullName email");
  if (!transaction) throw new ApiError(404, "Reward redemption not found");

  const note = String(req.body.note || "").trim();
  transaction.metadata = {
    ...(transaction.metadata || {}),
    status,
    fulfillmentNote: note,
    updatedBy: req.user._id,
    updatedAt: new Date(),
    ...(status === "fulfilled" ? { fulfilledAt: new Date(), fulfilledBy: req.user._id } : {}),
  };
  transaction.markModified("metadata");
  await transaction.save();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: "reward.redemption_status_updated",
    entityType: "PointTransaction",
    entity: transaction._id,
    message: `${req.user.username} marked ${transaction.metadata.rewardTitle || transaction.description} as ${status}`,
    metadata: { status, rewardId: transaction.metadata.rewardId },
  });

  await createNotification({
    recipient: transaction.user?._id || transaction.user,
    actor: req.user._id,
    type: "reward",
    title: "Reward fulfillment updated",
    message: `${transaction.metadata.rewardTitle || "Your reward"} is now ${status}.${note ? ` ${note}` : ""}`,
    entityType: "PointTransaction",
    entity: transaction._id,
    metadata: { rewardId: transaction.metadata.rewardId, status },
  });

  res.json({ success: true, data: transaction, message: "Reward redemption updated" });
});

export default {
  createRewardCatalogItem,
  deleteRewardCatalogItem,
  getAdminRewardsSummary,
  getLeaderboard,
  getMyRewards,
  redeemReward,
  updateRewardCatalogItem,
  updateRewardRedemptionStatus,
};

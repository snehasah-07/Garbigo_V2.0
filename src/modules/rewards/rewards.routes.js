import { Router } from "express";
import {
  createRewardCatalogItem,
  deleteRewardCatalogItem,
  getAdminRewardsSummary,
  getLeaderboard,
  getMyRewards,
  redeemReward,
  updateRewardCatalogItem,
  updateRewardRedemptionStatus,
} from "./rewards.controller.js";
import { requireRoles, verifyJWT } from "../../middlewares/auth.middleware.js";
import { USER_ROLES } from "../../config/roles.js";

const router = Router();

router.get('/leaderboard', getLeaderboard);
router.get('/me', verifyJWT, getMyRewards);
router.post('/redeem', verifyJWT, requireRoles(USER_ROLES.USER), redeemReward);
router.get('/admin/summary', verifyJWT, requireRoles(USER_ROLES.ADMIN), getAdminRewardsSummary);
router.post('/admin/catalog', verifyJWT, requireRoles(USER_ROLES.ADMIN), createRewardCatalogItem);
router.put('/admin/catalog/:id', verifyJWT, requireRoles(USER_ROLES.ADMIN), updateRewardCatalogItem);
router.delete('/admin/catalog/:id', verifyJWT, requireRoles(USER_ROLES.ADMIN), deleteRewardCatalogItem);
router.patch('/admin/redemptions/:id', verifyJWT, requireRoles(USER_ROLES.ADMIN), updateRewardRedemptionStatus);

export default router;

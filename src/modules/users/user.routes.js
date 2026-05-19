import { Router } from "express";
import { 
    registerUser,
    loginUser,
    logoutUser,
    getMyProfile,
    updateMyProfile,
    uploadAvatar
} from "./user.controller.js";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";
import { validateLogin, validateRegistration } from "../../middlewares/validation.middleware.js";

const router = Router();

router.route("/register").post(validateRegistration, registerUser);
router.route("/login").post(validateLogin, loginUser);

// Secured routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route('/me').get(verifyJWT, getMyProfile).put(verifyJWT, upload.single('avatar'), updateMyProfile);
router.route('/me/avatar').post(verifyJWT, upload.single('avatar'), uploadAvatar);

export default router;


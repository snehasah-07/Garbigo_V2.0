import { getHomePathForRole, USER_ROLES } from "../../config/roles.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import { User } from "../../models/user.models.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import { env, isProduction } from "../../config/env.js";
import { sendLoginNotification, sendSignupNotification } from "../../services/email.service.js";
import { logActivity } from "../../services/activity.service.js";
import { createNotification } from "../../services/notification.service.js";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax"
};

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating refresh and access token");
    }
};

const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password, role, fullName, phone, adminSignupCode } = req.body;
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();
    const requestedRole = role || USER_ROLES.USER;

    if (requestedRole === USER_ROLES.ADMIN && (!env.adminSignupCode || adminSignupCode !== env.adminSignupCode)) {
        throw new ApiError(403, "Admin accounts require a valid invite code");
    }

    const existedUser = await User.findOne({
        $or: [{ username: normalizedUsername }, { email: normalizedEmail }]
    });

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    const user = await User.create({
        username: normalizedUsername,
        email: normalizedEmail,
        password,
        role: requestedRole,
        fullName,
        phone
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    sendSignupNotification({ user: createdUser, req }).catch((error) => {
        console.error("[Email] Signup notification failed:", error.message);
    });

    await logActivity({
        actor: createdUser._id,
        actorRole: createdUser.role,
        action: "auth.signup",
        entityType: "User",
        entity: createdUser._id,
        message: `${createdUser.username} created a ${createdUser.role} account`,
        metadata: { email: createdUser.email },
    });

    await createNotification({
        recipient: createdUser._id,
        actor: createdUser._id,
        type: "auth",
        title: "Account created",
        message: `Your ${createdUser.role} account was created successfully.`,
        entityType: "User",
        entity: createdUser._id,
    });

    return res.status(201).json({
        success: true,
        data: createdUser,
        message: "User registered successfully"
    });
});

const loginUser = asyncHandler(async (req, res) => {
    const { email, username, password, role } = req.body;

    if (!username && !email) {
        throw new ApiError(400, "Username or email is required");
    }

    if (!password) {
        throw new ApiError(400, "Password is required");
    }

    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedUsername = username?.trim().toLowerCase();

    // Find the user by email or username
    const user = await User.findOne({
        $or: [
            ...(normalizedUsername ? [{ username: normalizedUsername }] : []),
            ...(normalizedEmail ? [{ email: normalizedEmail }] : [])
        ]
    });

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    // Check if user is active
    if (!user.isActive) {
        throw new ApiError(403, "Account is deactivated. Please contact support.");
    }

    if (role && user.role !== role) {
        throw new ApiError(403, `This account is registered as '${user.role}', not '${role}'`);
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid user credentials");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    sendLoginNotification({ user: loggedInUser, req }).catch((error) => {
        console.error("[Email] Login notification failed:", error.message);
    });

    await logActivity({
        actor: loggedInUser._id,
        actorRole: loggedInUser.role,
        action: "auth.login",
        entityType: "User",
        entity: loggedInUser._id,
        message: `${loggedInUser.username} signed in`,
        metadata: { email: loggedInUser.email },
    });

    await createNotification({
        recipient: loggedInUser._id,
        actor: loggedInUser._id,
        type: "auth",
        title: "New login",
        message: "Your account was used to sign in.",
        entityType: "User",
        entity: loggedInUser._id,
    });

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json({
            success: true,
            data: {
                user: loggedInUser,
                accessToken,
                refreshToken,
                redirectTo: getHomePathForRole(loggedInUser.role)
            },
            message: "User logged in successfully"
        });
});

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1 // this removes the field from document
            }
        },
        {
            new: true
        }
    );

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json({
            success: true,
            data: {},
            message: "User logged Out"
        });
});

export {
    registerUser,
    loginUser, 
    logoutUser
};

// Additional profile handlers
export const getMyProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, data: user });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
    const updates = {};
    ['fullName', 'phone', 'address'].forEach(k => {
        if (typeof req.body[k] === 'string') updates[k] = req.body[k];
    });

    if (req.file) {
        const result = await uploadOnCloudinary(req.file.path, 'garbigo/avatars');
        updates.avatar = { public_id: result.public_id, url: result.secure_url };
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password -refreshToken');
    res.json({ success: true, data: user, message: 'Profile updated' });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'No image file uploaded');
    const result = await uploadOnCloudinary(req.file.path, 'garbigo/avatars');
    const user = await User.findByIdAndUpdate(
        req.user._id,
        { avatar: { public_id: result.public_id, url: result.secure_url } },
        { new: true }
    ).select('-password -refreshToken');
    res.json({ success: true, data: user, message: 'Avatar updated' });
});


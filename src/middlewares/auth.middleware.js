import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { env } from "../config/env.js";

export const verifyJWT = asyncHandler(async (req, _, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            throw new ApiError(401, "Unauthorized request");
        }
    
        const decodedToken = jwt.verify(token, env.accessTokenSecret);
    
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken");
    
        if (!user) {
            throw new ApiError(401, "Invalid Access Token");
        }
    
        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});

export const requireRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized request");
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
        throw new ApiError(403, "You do not have permission to access this resource");
    }

    next();
};

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { canRoleAccess, getHomePathForRole } from "../config/roles.js";
import { User } from "../models/user.models.js";

const loginRedirect = (req) => `/login?next=${encodeURIComponent(req.originalUrl || "/")}`;

const getCookieToken = (req) => req.cookies?.accessToken;

const getUserFromRequest = async (req) => {
    const token = getCookieToken(req);
    if (!token) return null;

    const decodedToken = jwt.verify(token, env.accessTokenSecret);
    if (!decodedToken?._id) return null;

    return User.findById(decodedToken._id).select("-password -refreshToken");
};

export const redirectAuthenticated = async (req, res, next) => {
    try {
        const user = await getUserFromRequest(req);
        if (user) return res.redirect(getHomePathForRole(user.role));
    } catch {
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
    }

    return next();
};

export const requirePageAuth = (allowedRoles = []) => async (req, res, next) => {
    try {
        const user = await getUserFromRequest(req);

        if (!user) {
            return res.redirect(loginRedirect(req));
        }

        if (!canRoleAccess(user.role, allowedRoles)) {
            return res.redirect(getHomePathForRole(user.role));
        }

        req.user = user;
        return next();
    } catch {
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        return res.redirect(loginRedirect(req));
    }
};

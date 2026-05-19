export const USER_ROLES = Object.freeze({
    USER: "user",
    COLLECTOR: "collector",
    ADMIN: "admin",
});

export const ALL_ROLES = Object.freeze(Object.values(USER_ROLES));

export const ROLE_HOME_PATHS = Object.freeze({
    [USER_ROLES.USER]: "/dashboard",
    [USER_ROLES.COLLECTOR]: "/collector",
    [USER_ROLES.ADMIN]: "/admin-dashboard",
});

export const getHomePathForRole = (role) => ROLE_HOME_PATHS[role] || "/dashboard";

export const canRoleAccess = (role, allowedRoles = []) => {
    if (!allowedRoles.length) return true;
    return allowedRoles.includes(role);
};

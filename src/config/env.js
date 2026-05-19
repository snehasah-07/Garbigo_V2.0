import dotenv from "dotenv";

dotenv.config();

const toBoolean = (value, defaultValue = false) => {
    if (value === undefined || value === null || value === "") return defaultValue;
    return ["true", "1", "yes", "on"].includes(String(value).toLowerCase());
};

const toNumber = (value, defaultValue) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : defaultValue;
};

const trimString = (value) => (typeof value === "string" ? value.trim() : value);

const normalizeSmtpPassword = (value) => {
    if (typeof value !== "string") return value;
    return value.replace(/\s+/g, "");
};

export const env = Object.freeze({
    nodeEnv: process.env.NODE_ENV || "development",
    port: toNumber(process.env.PORT, 8000),
    appUrl: process.env.APP_URL || `http://localhost:${process.env.PORT || 8000}`,
    mongodbUri: process.env.MONGODB_URI,
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
    accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || "1d",
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
    refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || "7d",
    adminSignupCode: process.env.ADMIN_SIGNUP_CODE,
    corsOrigins: (process.env.CORS_ORIGIN || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    email: {
        enabled: toBoolean(process.env.EMAIL_NOTIFICATIONS_ENABLED, false),
        host: trimString(process.env.SMTP_HOST),
        port: toNumber(process.env.SMTP_PORT, 587),
        secure: toBoolean(process.env.SMTP_SECURE, false),
        user: trimString(process.env.SMTP_USER),
        pass: normalizeSmtpPassword(process.env.SMTP_PASS),
        from: trimString(process.env.SMTP_FROM) || "GARBIGO <no-reply@garbigo.local>",
    },
});

export const isProduction = env.nodeEnv === "production";

export const validateEnv = () => {
    const requiredKeys = [
        ["MONGODB_URI", env.mongodbUri],
        ["ACCESS_TOKEN_SECRET", env.accessTokenSecret],
        ["REFRESH_TOKEN_SECRET", env.refreshTokenSecret],
    ];

    const missing = requiredKeys
        .filter(([, value]) => !value)
        .map(([key]) => key);

    if (missing.length) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
};

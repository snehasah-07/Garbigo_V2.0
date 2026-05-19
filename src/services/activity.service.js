import { ActivityLog } from "../models/activityLog.models.js";

export const logActivity = async ({
    actor,
    actorRole,
    action,
    entityType,
    entity,
    message,
    metadata = {},
}) => {
    try {
        return await ActivityLog.create({
            actor,
            actorRole: actorRole || "system",
            action,
            entityType,
            entity,
            message,
            metadata,
        });
    } catch (error) {
        console.error("[ActivityLog] Failed to record activity:", error.message);
        return null;
    }
};

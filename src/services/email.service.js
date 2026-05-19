import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter;

const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

const isEmailConfigured = () =>
    env.email.enabled &&
    Boolean(env.email.host) &&
    Boolean(env.email.user) &&
    Boolean(env.email.pass);

const getTransporter = () => {
    if (!isEmailConfigured()) return null;

    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: env.email.host,
            port: env.email.port,
            secure: env.email.secure,
            requireTLS: !env.email.secure,
            auth: {
                user: env.email.user,
                pass: env.email.pass,
            },
        });
    }

    return transporter;
};

export const getEmailStatus = () => ({
    enabled: env.email.enabled,
    configured: isEmailConfigured(),
    host: env.email.host,
    from: env.email.from,
});

export const sendEmail = async ({ to, subject, text, html }) => {
    const mailer = getTransporter();

    if (!mailer) {
        console.info(`[Email] Skipped "${subject}" because SMTP is not configured.`);
        return { sent: false, skipped: true };
    }

    return mailer.sendMail({
        from: env.email.from,
        to,
        subject,
        text,
        html,
        disableFileAccess: true,
        disableUrlAccess: true,
    });
};

const getRequestContext = (req) => ({
    ip: req.ip || req.socket?.remoteAddress || "unknown",
    userAgent: req.get?.("user-agent") || "unknown",
    time: new Date().toUTCString(),
});

const buildAuthNotification = ({ title, intro, user, req }) => {
    const context = getRequestContext(req);
    const safeName = escapeHtml(user.fullName || user.username || "there");
    const safeIntro = escapeHtml(intro);

    return {
        text: [
            title,
            "",
            `Hi ${user.fullName || user.username || "there"},`,
            "",
            intro,
            "",
            `Time: ${context.time}`,
            `IP address: ${context.ip}`,
            `Device: ${context.userAgent}`,
            "",
            "If this was not you, please change your password or contact GARBIGO support immediately.",
        ].join("\n"),
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
                <h2 style="color:#16a34a">${escapeHtml(title)}</h2>
                <p>Hi ${safeName},</p>
                <p>${safeIntro}</p>
                <table style="border-collapse:collapse;margin:16px 0">
                    <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Time</td><td>${escapeHtml(context.time)}</td></tr>
                    <tr><td style="padding:4px 12px 4px 0;font-weight:bold">IP address</td><td>${escapeHtml(context.ip)}</td></tr>
                    <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Device</td><td>${escapeHtml(context.userAgent)}</td></tr>
                </table>
                <p>If this was not you, please change your password or contact GARBIGO support immediately.</p>
            </div>
        `,
    };
};

export const sendSignupNotification = ({ user, req }) => {
    const message = buildAuthNotification({
        title: "Welcome to GARBIGO",
        intro: `A new ${user.role} account was created for ${user.email}.`,
        user,
        req,
    });

    return sendEmail({
        to: user.email,
        subject: "Your GARBIGO account was created",
        ...message,
    });
};

export const sendLoginNotification = ({ user, req }) => {
    const message = buildAuthNotification({
        title: "New login to your GARBIGO account",
        intro: `Your ${user.role} account was just used to sign in.`,
        user,
        req,
    });

    return sendEmail({
        to: user.email,
        subject: "New GARBIGO login",
        ...message,
    });
};

export const sendPickupCreatedNotification = ({ user, pickup }) => {
    return sendEmail({
        to: user.email,
        subject: "Pickup request received",
        text: [
            "Pickup request received",
            "",
            `Hi ${user.fullName || user.username || "there"},`,
            "",
            "Your pickup request has been created and is waiting for dispatch review.",
            `Request ID: ${pickup._id}`,
            `Scheduled date: ${new Date(pickup.scheduledDate).toDateString()}`,
            `Time slot: ${pickup.scheduledTimeSlot}`,
            "",
            "You can track it from your GARBIGO dashboard.",
        ].join("\n"),
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
                <h2 style="color:#16a34a">Pickup request received</h2>
                <p>Hi ${escapeHtml(user.fullName || user.username || "there")},</p>
                <p>Your pickup request has been created and is waiting for dispatch review.</p>
                <p><strong>Request ID:</strong> ${escapeHtml(pickup._id)}</p>
                <p><strong>Scheduled date:</strong> ${escapeHtml(new Date(pickup.scheduledDate).toDateString())}</p>
                <p><strong>Time slot:</strong> ${escapeHtml(pickup.scheduledTimeSlot)}</p>
                <p>You can track it from your GARBIGO dashboard.</p>
            </div>
        `,
    });
};

export const sendPickupStatusNotification = ({ user, pickup, status }) => {
    return sendEmail({
        to: user.email,
        subject: `Pickup request ${status}`,
        text: [
            `Pickup request ${status}`,
            "",
            `Hi ${user.fullName || user.username || "there"},`,
            "",
            `Your pickup request status is now: ${status}.`,
            `Request ID: ${pickup._id}`,
            "",
            "Open your GARBIGO dashboard for details.",
        ].join("\n"),
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
                <h2 style="color:#16a34a">Pickup request ${escapeHtml(status)}</h2>
                <p>Hi ${escapeHtml(user.fullName || user.username || "there")},</p>
                <p>Your pickup request status is now: <strong>${escapeHtml(status)}</strong>.</p>
                <p><strong>Request ID:</strong> ${escapeHtml(pickup._id)}</p>
                <p>Open your GARBIGO dashboard for details.</p>
            </div>
        `,
    });
};

export const sendComplaintNotification = ({ user, complaint, subject = "Complaint update" }) => {
    return sendEmail({
        to: user.email,
        subject,
        text: [
            subject,
            "",
            `Hi ${user.fullName || user.username || "there"},`,
            "",
            `Complaint: ${complaint.title}`,
            `Status: ${complaint.status}`,
            `Priority: ${complaint.priority}`,
            "",
            "Open your GARBIGO dashboard for details.",
        ].join("\n"),
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
                <h2 style="color:#16a34a">${escapeHtml(subject)}</h2>
                <p>Hi ${escapeHtml(user.fullName || user.username || "there")},</p>
                <p><strong>Complaint:</strong> ${escapeHtml(complaint.title)}</p>
                <p><strong>Status:</strong> ${escapeHtml(complaint.status)}</p>
                <p><strong>Priority:</strong> ${escapeHtml(complaint.priority)}</p>
                <p>Open your GARBIGO dashboard for details.</p>
            </div>
        `,
    });
};

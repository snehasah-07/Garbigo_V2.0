import { Router } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { LEGACY_PAGE_REDIRECTS, PAGE_ROUTES } from "../config/pages.js";
import { redirectAuthenticated, requirePageAuth } from "../middlewares/pageAuth.middleware.js";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsDir = path.join(__dirname, "../views");

const preventPageCache = (req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("Surrogate-Control", "no-store");
    next();
};

const sendView = (file) => (req, res) => {
    res.sendFile(path.join(viewsDir, file));
};

Object.entries(LEGACY_PAGE_REDIRECTS).forEach(([legacyPath, canonicalPath]) => {
    router.get(legacyPath, (req, res) => res.redirect(301, canonicalPath));
});

PAGE_ROUTES.forEach((route) => {
    const middlewares = [];

    if (route.guestOnly) {
        middlewares.push(preventPageCache);
        middlewares.push(redirectAuthenticated);
    }

    if (route.roles) {
        middlewares.push(preventPageCache);
        middlewares.push(requirePageAuth(route.roles));
    }

    router.get(route.path, ...middlewares, sendView(route.file));
});

router.use((req, res) => {
    res.status(404).sendFile(path.join(viewsDir, "index.html"));
});

export default router;

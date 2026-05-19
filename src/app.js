import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import apiRoutes from "./routes/api.routes.js";
import pageRoutes from "./routes/page.routes.js";
import { env, isProduction } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";

const app = express();

const allowedOrigins = [
    `http://localhost:${env.port}`,
    `http://127.0.0.1:${env.port}`,
    ...env.corsOrigins,
];

app.use(cors({
    origin: isProduction ? allowedOrigins : true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

app.use(express.static(path.join(process.cwd(), "public"), {
    index: false,
    maxAge: isProduction ? "1d" : 0,
}));

app.use("/api", apiRoutes);
app.use("/", pageRoutes);

app.use(errorHandler);

export { app };

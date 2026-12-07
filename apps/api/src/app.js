import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { contentRoutes } from "./routes/contentRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
export const createApp = () => {
    const app = express();
    // One proxy hop (Render/Vercel); without it every client shares the proxy IP and the rate limit.
    app.set("trust proxy", 1);
    app.use(cors({ origin: env.corsOrigins, credentials: true }));
    app.use(express.json());
    app.use(cookieParser());
    app.get("/health", (_req, res) => {
        res.json({ ok: true });
    });
    app.use("/auth", authRoutes);
    app.use("/api", contentRoutes);
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
};

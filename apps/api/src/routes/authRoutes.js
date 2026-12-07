import express from "express";
import { authController } from "../controllers/authController.js";
import { authService } from "../services/authService.js";
import { rateLimit, emailKey } from "../middleware/rateLimit.js";

const perIp = (max) => rateLimit({ windowMs: 60_000, max });
const perEmail = (max) => rateLimit({ windowMs: 60 * 60_000, max, key: emailKey });

export const authRoutes = express.Router();

authRoutes.post("/signup", perIp(5), perEmail(5), authController.signup);
authRoutes.post("/login", perIp(10), perEmail(20), authController.login);
authRoutes.post("/verify-email", perIp(20), authController.verifyEmail);
authRoutes.post("/resend-verification", perIp(5), perEmail(3), authController.resendVerification);
authRoutes.get("/me", authService.authenticate, authController.getCurrentUser);
authRoutes.post("/logout", authController.logout);

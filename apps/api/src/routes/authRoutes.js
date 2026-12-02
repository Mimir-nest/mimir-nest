import express from "express";
import { authController } from "../controllers/authController.js";
import { authService } from "../services/authService.js";

export const authRoutes = express.Router();

authRoutes.post("/signup", authController.signup);
authRoutes.post("/login", authController.login);
authRoutes.post("/verify-email", authController.verifyEmail);
authRoutes.post("/resend-verification", authController.resendVerification);
authRoutes.get("/me", authService.authenticate, authController.getCurrentUser);
authRoutes.post("/logout", authController.logout);

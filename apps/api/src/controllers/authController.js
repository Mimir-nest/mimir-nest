import { z } from "zod";
import { authService } from "../services/authService.js";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

const signupSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255),
    password: z.string().min(6).max(72),
    confirmpass: z.string(),
  })
  .refine((value) => value.password === value.confirmpass, {
    message: "Passwords do not match",
    path: ["confirmpass"],
  });

const verificationSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
});

const emailSchema = z.object({
  email: z.string().trim().email().max(255),
});

function parseBody(schema, req) {
  const parsed = schema.parse(req.body);
  if (
    typeof parsed.password === "string" &&
    Buffer.byteLength(parsed.password, "utf8") > 72
  ) {
    throw new z.ZodError([
      {
        code: "too_big",
        maximum: 72,
        type: "string",
        inclusive: true,
        exact: false,
        message: "Password must not exceed 72 bytes",
        path: ["password"],
      },
    ]);
  }
  return parsed;
}

export const authController = {
  async signup(req, res, next) {
    try {
      const body = parseBody(signupSchema, req);
      res.status(201).json(await authService.signup(body));
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const body = parseBody(credentialsSchema, req);
      res.json(await authService.login(body, res));
    } catch (error) {
      next(error);
    }
  },

  async getCurrentUser(req, res, next) {
    try {
      res.json(await authService.getCurrentUser(req.authUserId));
    } catch (error) {
      next(error);
    }
  },

  logout(_req, res) {
    res.json(authService.logout(res));
  },

  async verifyEmail(req, res, next) {
    try {
      const { token } = verificationSchema.parse(req.body);
      res.json(await authService.verifyEmail(token));
    } catch (error) {
      next(error);
    }
  },

  async resendVerification(req, res, next) {
    try {
      const { email } = emailSchema.parse(req.body);
      res.json(await authService.resendVerification(email));
    } catch (error) {
      next(error);
    }
  },
};

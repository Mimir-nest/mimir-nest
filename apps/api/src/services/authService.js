import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { pendingSignups, users } from "../db/schema.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";
import { sendVerificationEmail, assertEmailConfigured } from "./emailService.js";

const SESSION_COOKIE = "mimir_session";
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
// Compared against when the email is unknown so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString("hex"), 12);
const VERIFICATION_DURATION_MS = 24 * 60 * 60 * 1000;

function hashVerificationToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function getJwtSecret() {
  if (!env.jwtSecret || Buffer.byteLength(env.jwtSecret) < 32) {
    throw new HttpError(503, "Authentication is not configured", "AUTH_UNAVAILABLE");
  }
  return env.jwtSecret;
}

function publicUser(user) {
  return {
    id: user.userId,
    userId: user.userId,
    name: user.name,
    email: user.email,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
  };
}

function createSessionToken(userId) {
  return jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    subject: userId,
    expiresIn: SESSION_DURATION_SECONDS,
  });
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: "lax",
    path: "/auth",
    maxAge: SESSION_DURATION_SECONDS * 1000,
  };
}

function createVerificationToken() {
  return randomBytes(32).toString("hex");
}

function isEmailConflict(error) {
  return (
    error?.code === "23505" &&
    ["users_email_unique", "pending_signups_email_unique"].includes(error.constraint)
  );
}

export const authService = {
  async signup({ name, email, password }) {
    assertEmailConfigured();
    const db = getDb();
    const verificationToken = createVerificationToken();
    const verificationExpires = new Date(Date.now() + VERIFICATION_DURATION_MS).toISOString();
    const normalizedEmail = email.trim().toLowerCase();
    const [existingUser] = await db
      .select({ userId: users.userId })
      .from(users)
      .where(sql`lower(${users.email}) = ${normalizedEmail}`)
      .limit(1);
    if (existingUser) {
      throw new HttpError(409, "An account with this email already exists", "EMAIL_EXISTS");
    }

    await db
      .delete(pendingSignups)
      .where(lt(pendingSignups.verificationExpires, new Date().toISOString()));

    const passwordHash = await bcrypt.hash(password, 12);

    try {
      await db
        .insert(pendingSignups)
        .values({
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
          verificationToken: hashVerificationToken(verificationToken),
          verificationExpires,
        });
    } catch (error) {
      if (isEmailConflict(error)) {
        throw new HttpError(409, "An account or pending signup with this email already exists", "EMAIL_EXISTS");
      }
      throw error;
    }

    await sendVerificationEmail(normalizedEmail, name.trim(), verificationToken);
    return {
      success: true,
      message: "Verification email sent. Your account will be created after you verify your email.",
      isEmailVerified: false,
      userdata: { name: name.trim(), email: normalizedEmail },
    };
  },

  async login({ email, password }, res) {
    const db = getDb();
    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${normalizedEmail}`)
      .limit(1);

    const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user?.password || !passwordOk) {
      throw new HttpError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }
    if (!user.isEmailVerified) {
      throw new HttpError(403, "Please verify your email address before logging in", "EMAIL_NOT_VERIFIED");
    }

    res.cookie(SESSION_COOKIE, createSessionToken(user.userId), cookieOptions());
    return { success: true, user: publicUser(user) };
  },

  async getCurrentUser(userId) {
    const db = getDb();
    const [user] = await db.select().from(users).where(eq(users.userId, userId)).limit(1);
    if (!user) {
      throw new HttpError(401, "Authentication required", "UNAUTHENTICATED");
    }
    return { success: true, user: publicUser(user) };
  },

  logout(res) {
    res.clearCookie(SESSION_COOKIE, { ...cookieOptions(), maxAge: undefined });
    return { success: true, message: "Signed out successfully" };
  },

  async verifyEmail(token) {
    const db = getDb();
    const tokenHash = hashVerificationToken(token);
    try {
      await db.transaction(async (tx) => {
        const [pending] = await tx
          .select()
          .from(pendingSignups)
          .where(
            and(
              eq(pendingSignups.verificationToken, tokenHash),
              gt(pendingSignups.verificationExpires, new Date().toISOString())
            )
          )
          .limit(1)
          .for("update");

        if (pending) {
          await tx.insert(users).values({
            name: pending.name,
            email: pending.email,
            password: pending.passwordHash,
            provider: "credentials",
            isEmailVerified: true,
          });
          await tx.delete(pendingSignups).where(eq(pendingSignups.id, pending.id));
          return;
        }

        const [legacyUser] = await tx
          .select({ userId: users.userId })
          .from(users)
          .where(
            and(
              eq(users.verificationToken, tokenHash),
              eq(users.isEmailVerified, false),
              gt(users.verificationExpires, new Date().toISOString())
            )
          )
          .limit(1)
          .for("update");

        if (!legacyUser) {
          throw new HttpError(400, "Verification link is invalid or expired", "INVALID_VERIFICATION_TOKEN");
        }

        await tx
          .update(users)
          .set({
            isEmailVerified: true,
            verificationToken: null,
            verificationExpires: null,
          })
          .where(eq(users.userId, legacyUser.userId));
      });
    } catch (error) {
      if (isEmailConflict(error)) {
        throw new HttpError(409, "An account with this email already exists", "EMAIL_EXISTS");
      }
      throw error;
    }

    return { success: true, message: "Email verified successfully" };
  },

  async resendVerification(email) {
    assertEmailConfigured();
    const db = getDb();
    const normalizedEmail = email.trim().toLowerCase();
    const [pending] = await db
      .select()
      .from(pendingSignups)
      .where(eq(pendingSignups.email, normalizedEmail))
      .limit(1);

    if (pending) {
      const verificationToken = createVerificationToken();
      const verificationExpires = new Date(Date.now() + VERIFICATION_DURATION_MS).toISOString();

      await db
        .update(pendingSignups)
        .set({
          verificationToken: hashVerificationToken(verificationToken),
          verificationExpires,
        })
        .where(eq(pendingSignups.id, pending.id));

      await sendVerificationEmail(pending.email, pending.name, verificationToken);
      return {
        success: true,
        message: "If the account needs verification, a link will be sent to that email.",
      };
    }

    const [legacyUser] = await db
      .select()
      .from(users)
      .where(
        and(
          sql`lower(${users.email}) = ${normalizedEmail}`,
          eq(users.isEmailVerified, false)
        )
      )
      .limit(1);

    if (!legacyUser) {
      return {
        success: true,
        message: "If the account needs verification, a link will be sent to that email.",
      };
    }

    const verificationToken = createVerificationToken();
    const verificationExpires = new Date(Date.now() + VERIFICATION_DURATION_MS).toISOString();

    await db
      .update(users)
      .set({
        verificationToken: hashVerificationToken(verificationToken),
        verificationExpires,
      })
      .where(eq(users.userId, legacyUser.userId));

    await sendVerificationEmail(legacyUser.email, legacyUser.name, verificationToken);
    return {
      success: true,
      message: "If the account needs verification, a link will be sent to that email.",
    };
  },

  authenticate(req, _res, next) {
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) {
      next(new HttpError(401, "Authentication required", "UNAUTHENTICATED"));
      return;
    }

    try {
      const payload = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
      if (typeof payload !== "object" || typeof payload.sub !== "string") {
        throw new HttpError(401, "Authentication required", "UNAUTHENTICATED");
      }
      req.authUserId = payload.sub;
      next();
    } catch (error) {
      if (error instanceof HttpError) {
        next(error);
      } else if (error instanceof jwt.JsonWebTokenError) {
        next(new HttpError(401, "Authentication required", "UNAUTHENTICATED"));
      } else {
        next(error);
      }
    }
  },
};

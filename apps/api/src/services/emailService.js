import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export function assertEmailConfigured() {
  const { host, port, user, password, from } = env.smtp;
  if (!host || !port || !user || !password || !from) {
    throw new HttpError(
      503,
      "Email verification is not configured. Configure SMTP settings and try again.",
      "EMAIL_NOT_CONFIGURED"
    );
  }
}

export async function sendVerificationEmail(email, name, token) {
  assertEmailConfigured();
  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.password,
    },
  });

  const verificationUrl = new URL("/auth/verify-email", env.webUrl);
  verificationUrl.searchParams.set("token", token);
  await transporter.sendMail({
    from: env.smtp.from,
    to: email,
    subject: "Verify your Mimir Nest account",
    text: `Hi ${name},\n\nVerify your email address using this link (valid for 24 hours):\n${verificationUrl}\n\nIf you did not create an account, you can ignore this email.`,
    html: `<p>Hi ${escapeHtml(name)},</p><p>Verify your email address using the link below. It is valid for 24 hours.</p><p><a href="${escapeHtml(verificationUrl.toString())}">Verify email</a></p><p>If you did not create an account, you can ignore this email.</p>`,
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

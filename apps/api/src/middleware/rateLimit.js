import { HttpError } from "../utils/httpError.js";

// shortcut: in-memory, per process. Fine for one instance; use a shared store (Redis) if you scale out.
const MAX_KEYS = 10000;

export const rateLimit = ({ windowMs, max, key = (req) => req.ip }) => {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (now > v.resetTime) hits.delete(k);
  }, windowMs);
  timer.unref();

  return (req, _res, next) => {
    const id = key(req);
    if (!id) return next();
    const now = Date.now();
    let record = hits.get(id);
    if (!record || now > record.resetTime) {
      if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value);
      record = { count: 0, resetTime: now + windowMs };
      hits.set(id, record);
    }
    record.count += 1;
    if (record.count > max) {
      return next(new HttpError(429, "Too many requests, please try again later.", "RATE_LIMITED"));
    }
    next();
  };
};

// Limits per target mailbox so one address cannot be mail-bombed from many IPs.
export const emailKey = (req) =>
  typeof req.body?.email === "string" ? `email:${req.body.email.trim().toLowerCase()}` : null;

import crypto from "node:crypto";

// Passwords: scrypt with per-user salt. Sessions: HMAC-signed cookie.
// Reset tokens: only the SHA-256 hash is stored, with expiry.

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  try {
    const [, salt, hash] = String(stored || "").split(":");
    if (!salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(candidate, Buffer.from(hash, "hex"));
  } catch { return false; }
}

function secret() {
  return process.env.SESSION_SECRET || "quotecraft-dev-secret-change-me";
}

export function createSession(userId) {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + 30 * 864e5 })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function readSession(token) {
  try {
    const [payload, sig] = String(token || "").split(".");
    if (!payload || !sig) return null;
    const expected = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp > Date.now() ? data.uid : null;
  } catch { return null; }
}

export const SESSION_COOKIE = "qc_session";
export function sessionCookieOptions() {
  return {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86400,
    secure: Boolean(process.env.VERCEL),
  };
}

export function newResetToken() {
  const token = crypto.randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3600e3).toISOString() };
}
export function hashToken(token) {
  return crypto.createHash("sha256").update(String(token || "")).digest("hex");
}

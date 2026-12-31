import { mutate } from "@/lib/db";
import { hashPassword, hashToken } from "@/lib/auth";
import { json, fail, readJson } from "@/lib/api";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(request) {
  if (rateLimited(`reset:${clientIp(request)}`, 10, 3600e3)) return fail("Too many requests. Try again later.", 429);
  const body = await readJson(request);
  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 8) return fail("Password must be at least 8 characters.", 422, { password: "At least 8 characters." });
  const tokenHash = hashToken(body.token);
  const ok = await mutate(async (db) => {
    const user = db.users.find((u) => u.resetTokenHash === tokenHash);
    if (!user || !user.resetExpiresAt || new Date(user.resetExpiresAt).getTime() < Date.now()) return false;
    user.passwordHash = hashPassword(password);
    user.resetTokenHash = null; user.resetExpiresAt = null;
    return true;
  });
  if (!ok) return fail("This reset link is invalid or has expired. Request a new one.", 400);
  return json({ ok: true, message: "Password updated. You can now log in." });
}

import { loadDb } from "@/lib/db";
import { verifyPassword, createSession, SESSION_COOKIE } from "@/lib/auth";
import { clean } from "@/lib/validate";
import { json, fail, readJson, sessionUserPayload } from "@/lib/api";
import { rateLimited, clientIp } from "@/lib/rateLimit";

export async function POST(request) {
  const body = await readJson(request);
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (rateLimited(`login:${clientIp(request)}:${email}`, 10, 15 * 60e3))
    return fail("Too many failed attempts. Wait 15 minutes and try again.", 429);
  const db = await loadDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash))
    return fail("Email or password is incorrect.", 401);
  const res = json({ user: sessionUserPayload(user) });
  res.headers.append("Set-Cookie", `${SESSION_COOKIE}=${createSession(user.id)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 86400}${process.env.VERCEL ? "; Secure" : ""}`);
  return res;
}

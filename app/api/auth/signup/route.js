import { mutate, id } from "@/lib/db";
import { hashPassword, createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { validateCredentials } from "@/lib/validate";
import { json, fail, readJson, sessionUserPayload } from "@/lib/api";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { sendEmail, templates } from "@/lib/email";

export async function POST(request) {
  if (rateLimited(`signup:${clientIp(request)}`, 10, 3600e3)) return fail("Too many sign-ups from this connection. Try again later.", 429);
  const { errors, name, email, password } = validateCredentials(await readJson(request), { requireName: true });
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", 422, errors);
  let created = null;
  const result = await mutate(async (db) => {
    if (db.users.some((u) => u.email === email)) return { conflict: true };
    created = {
      id: id("user"), name, email, passwordHash: hashPassword(password), plan: "free",
      paddleCustomerId: null, paddleSubscriptionId: null, planExpiresAt: null,
      resetTokenHash: null, resetExpiresAt: null, createdAt: new Date().toISOString(),
    };
    db.users.push(created);
    await sendEmail(db, { to: email, ...templates.welcome(created) });
    return { user: created };
  });
  if (result.conflict) return fail("An account with this email already exists. Log in instead.", 409, { email: "Email already registered." });
  const res = json({ user: sessionUserPayload(created) }, 201);
  res.headers.append("Set-Cookie", `${SESSION_COOKIE}=${createSession(created.id)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionCookieOptions().maxAge}${process.env.VERCEL ? "; Secure" : ""}`);
  return res;
}

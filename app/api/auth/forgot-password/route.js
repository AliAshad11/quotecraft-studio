import { mutate } from "@/lib/db";
import { newResetToken } from "@/lib/auth";
import { clean, isEmail } from "@/lib/validate";
import { json, fail, readJson } from "@/lib/api";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { sendEmail, templates } from "@/lib/email";

export async function POST(request) {
  if (rateLimited(`forgot:${clientIp(request)}`, 5, 3600e3)) return fail("Too many requests. Try again later.", 429);
  const email = clean((await readJson(request)).email, 120).toLowerCase();
  if (!isEmail(email)) return fail("Enter a valid email address.", 422, { email: "Enter a valid email address." });
  await mutate(async (db) => {
    const user = db.users.find((u) => u.email === email);
    if (!user) return; // never reveal whether the account exists
    const { token, tokenHash, expiresAt } = newResetToken();
    user.resetTokenHash = tokenHash; user.resetExpiresAt = expiresAt;
    const base = process.env.NEXT_PUBLIC_SITE_URL || "https://quotecraft-studio.vercel.app";
    await sendEmail(db, { to: email, ...templates.passwordReset(user, `${base}/reset-password?token=${token}`) });
  });
  return json({ ok: true, message: "If an account exists for that email, a reset link is on its way." });
}

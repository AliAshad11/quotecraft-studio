import { mutate } from "@/lib/db";
import { json, fail } from "@/lib/api";
import { verifyPaddleSignature, applyPaddleEvent } from "@/lib/paddle";
import { sendEmail, templates, OWNER_EMAIL } from "@/lib/email";

export async function POST(request) {
  const rawBody = await request.text();
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return fail("Webhook secret not configured.", 503);
  if (!verifyPaddleSignature(rawBody, request.headers.get("paddle-signature"), secret))
    return fail("Invalid signature.", 401);
  let event;
  try { event = JSON.parse(rawBody); } catch { return fail("Invalid JSON.", 400); }
  await mutate(async (db) => {
    const { user, emails } = applyPaddleEvent(db, event);
    for (const mail of emails) {
      const to = mail.to === "owner" ? OWNER_EMAIL() : mail.to;
      const tpl = templates[mail.kind];
      if (tpl) await sendEmail(db, { to, ...tpl(user || { name: "Customer", email: to }, mail.detail) });
    }
  });
  return json({ ok: true });
}

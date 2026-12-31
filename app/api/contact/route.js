import { mutate, id } from "@/lib/db";
import { clean, isEmail } from "@/lib/validate";
import { json, fail, readJson } from "@/lib/api";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { sendEmail, templates, OWNER_EMAIL } from "@/lib/email";

export async function POST(request) {
  if (rateLimited(`contact:${clientIp(request)}`, 5, 3600e3)) return fail("Too many messages. Try again later.", 429);
  const body = await readJson(request);
  if (clean(body.website, 100)) return json({ ok: true }); // honeypot: silently drop bots
  const msg = {
    id: id("msg"), name: clean(body.name, 80), email: clean(body.email, 120).toLowerCase(),
    subject: clean(body.subject, 140), message: clean(body.message, 4000),
    read: false, createdAt: new Date().toISOString(),
  };
  const errors = {};
  if (msg.name.length < 2) errors.name = "Enter your name.";
  if (!isEmail(msg.email)) errors.email = "Enter a valid email address.";
  if (msg.subject.length < 3) errors.subject = "Add a subject.";
  if (msg.message.length < 10) errors.message = "Write a little more (at least 10 characters).";
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", 422, errors);
  await mutate(async (db) => {
    db.messages.unshift(msg);
    await sendEmail(db, { to: OWNER_EMAIL(), ...templates.contactOwner(msg) });
    await sendEmail(db, { to: msg.email, ...templates.contactAck(msg) });
  });
  return json({ ok: true, message: "Message received. We emailed you a confirmation." }, 201);
}

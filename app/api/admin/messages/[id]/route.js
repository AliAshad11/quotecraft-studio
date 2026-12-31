import { mutate, isPlatformAdmin } from "@/lib/db";
import { json, fail, readJson, currentUser } from "@/lib/api";

async function guard(request) {
  const user = await currentUser(request);
  if (!user) return fail("Log in first.", 401);
  if (!isPlatformAdmin(user)) return fail("Platform admin only.", 403);
  return null;
}
export async function PATCH(request, { params }) {
  const denied = await guard(request); if (denied) return denied;
  const { id } = await params;
  const body = await readJson(request);
  const found = await mutate(async (db) => {
    const msg = db.messages.find((m) => m.id === id);
    if (!msg) return false;
    msg.read = Boolean(body.read);
    return true;
  });
  return found ? json({ ok: true }) : fail("Message not found.", 404);
}
export async function DELETE(request, { params }) {
  const denied = await guard(request); if (denied) return denied;
  const { id } = await params;
  const removed = await mutate(async (db) => {
    const before = db.messages.length;
    db.messages = db.messages.filter((m) => m.id !== id);
    return db.messages.length < before;
  });
  return removed ? json({ ok: true }) : fail("Message not found.", 404);
}

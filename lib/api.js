import { loadDb, publicUser, isPlatformAdmin } from "./db.js";
import { readSession, SESSION_COOKIE } from "./auth.js";
import { isPro } from "./plans.js";

export const json = (data, status = 200) => Response.json(data, { status });
export const fail = (error, status = 400, errors) => json(errors ? { error, errors } : { error }, status);

export async function currentUser(request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  const uid = match ? readSession(decodeURIComponent(match[1])) : null;
  if (!uid) return null;
  const db = await loadDb();
  return db.users.find((u) => u.id === uid) || null;
}
export function sessionUserPayload(user) {
  return { ...publicUser(user), pro: isPro(user), platformAdmin: isPlatformAdmin(user) };
}
export async function readJson(request) {
  try { return await request.json(); } catch { return {}; }
}

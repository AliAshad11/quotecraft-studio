import { SESSION_COOKIE } from "@/lib/auth";
import { json } from "@/lib/api";
export async function POST() {
  const res = json({ ok: true });
  res.headers.append("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  return res;
}

import { loadDb, publicUser, isPlatformAdmin } from "@/lib/db";
import { json, fail, currentUser } from "@/lib/api";
import { isPro } from "@/lib/plans";

export async function GET(request) {
  const user = await currentUser(request);
  if (!user) return fail("Log in first.", 401);
  if (!isPlatformAdmin(user)) return fail("Platform admin only.", 403);
  const db = await loadDb();
  return json({
    stats: {
      users: db.users.length,
      proUsers: db.users.filter((u) => isPro(u)).length,
      cloudQuotes: db.quotes.length,
      unreadMessages: db.messages.filter((m) => !m.read).length,
      paymentEvents: db.paymentEvents.length,
    },
    users: db.users.map((u) => ({ ...publicUser(u), pro: isPro(u) })),
    paymentEvents: db.paymentEvents.slice(0, 50),
    messages: db.messages.slice(0, 50),
    emailLog: db.emailLog.slice(0, 50),
  });
}

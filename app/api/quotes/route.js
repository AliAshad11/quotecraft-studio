import { loadDb, mutate, id } from "@/lib/db";
import { json, fail, readJson, currentUser } from "@/lib/api";
import { isPro } from "@/lib/plans";
import { sanitiseQuote } from "@/lib/quotes";
import { clean } from "@/lib/validate";

async function requirePro(request) {
  const user = await currentUser(request);
  if (!user) return { error: fail("Log in to use cloud sync.", 401) };
  if (!isPro(user)) return { error: fail("Cloud sync is a Pro feature. Upgrade to sync quotes to your account.", 403) };
  return { user };
}

export async function GET(request) {
  const { user, error } = await requirePro(request);
  if (error) return error;
  const db = await loadDb();
  const q = clean(new URL(request.url).searchParams.get("q") || "", 80).toLowerCase();
  const quotes = db.quotes
    .filter((row) => row.userId === user.id)
    .filter((row) => !q || [row.quote.clientName, row.quote.projectTitle, row.quote.quoteNumber].join(" ").toLowerCase().includes(q))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return json({ quotes });
}

export async function POST(request) {
  const { user, error } = await requirePro(request);
  if (error) return error;
  const { quote, errors } = sanitiseQuote((await readJson(request)).quote);
  if (Object.keys(errors).length) return fail("Please fix the quote fields.", 422, errors);
  const now = new Date().toISOString();
  const row = await mutate(async (db) => {
    const existing = quote.id && db.quotes.find((r) => r.userId === user.id && r.quote.id === quote.id);
    if (existing) { existing.quote = quote; existing.updatedAt = now; return existing; }
    const created = { id: id("quote"), userId: user.id, quote: { ...quote, id: quote.id || id("q") }, createdAt: now, updatedAt: now };
    db.quotes.unshift(created);
    return created;
  });
  return json({ quote: row }, 201);
}

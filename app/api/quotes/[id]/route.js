import { mutate } from "@/lib/db";
import { json, fail, readJson, currentUser } from "@/lib/api";
import { isPro } from "@/lib/plans";
import { sanitiseQuote } from "@/lib/quotes";

async function requirePro(request) {
  const user = await currentUser(request);
  if (!user) return { error: fail("Log in to use cloud sync.", 401) };
  if (!isPro(user)) return { error: fail("Cloud sync is a Pro feature.", 403) };
  return { user };
}

export async function PATCH(request, { params }) {
  const { user, error } = await requirePro(request);
  if (error) return error;
  const { id } = await params;
  const { quote, errors } = sanitiseQuote((await readJson(request)).quote);
  if (Object.keys(errors).length) return fail("Please fix the quote fields.", 422, errors);
  const row = await mutate(async (db) => {
    const found = db.quotes.find((r) => r.id === id && r.userId === user.id);
    if (!found) return null;
    found.quote = { ...quote, id: found.quote.id };
    found.updatedAt = new Date().toISOString();
    return found;
  });
  if (!row) return fail("Quote not found.", 404);
  return json({ quote: row });
}

export async function DELETE(request, { params }) {
  const { user, error } = await requirePro(request);
  if (error) return error;
  const { id } = await params;
  const removed = await mutate(async (db) => {
    const before = db.quotes.length;
    db.quotes = db.quotes.filter((r) => !(r.id === id && r.userId === user.id));
    return db.quotes.length < before;
  });
  if (!removed) return fail("Quote not found.", 404);
  return json({ ok: true });
}

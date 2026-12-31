import { json, fail, currentUser } from "@/lib/api";
import { paddleConfigured, createCheckoutTransaction } from "@/lib/paddle";
import { isPro } from "@/lib/plans";

export async function POST(request) {
  const user = await currentUser(request);
  if (!user) return fail("Log in first, then upgrade to Pro.", 401);
  if (isPro(user)) return fail("You already have Pro.", 409);
  if (!paddleConfigured())
    return fail("Online payment is being set up. Pro checkout will open here soon — the free builder works fully meanwhile.", 503);
  try {
    const checkout = await createCheckoutTransaction(user);
    return json({ ...checkout, clientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || null, paddleEnv: process.env.PADDLE_ENV || "sandbox" });
  } catch (err) {
    return fail(`Checkout could not start: ${err.message}`, 502);
  }
}

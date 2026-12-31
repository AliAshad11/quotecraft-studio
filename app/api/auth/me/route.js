import { json, currentUser, sessionUserPayload } from "@/lib/api";
import { paddleConfigured } from "@/lib/paddle";
export async function GET(request) {
  const user = await currentUser(request);
  return json({
    user: user ? sessionUserPayload(user) : null,
    billingConfigured: paddleConfigured(),
    paddleClientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || null,
    paddleEnv: process.env.PADDLE_ENV || "sandbox",
  });
}

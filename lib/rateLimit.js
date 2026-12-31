// Simple in-memory rate limiter (per server instance). Enough to slow
// credential stuffing and form spam on a small deployment.
const buckets = new Map();
export function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { buckets.set(key, hits); return true; }
  hits.push(now); buckets.set(key, hits); return false;
}
export function clientIp(request) {
  return (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
}

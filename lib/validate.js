export function clean(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value || "");
}
export function validateCredentials(body = {}, { requireName = false } = {}) {
  const errors = {};
  const name = clean(body.name, 80);
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (requireName && name.length < 2) errors.name = "Enter your name.";
  if (!isEmail(email)) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (password.length > 200) errors.password = "Password is too long.";
  return { errors, name, email, password };
}

/** Secret for signing admin sessions and hashing visitor ids. Read lazily so builds don't need it. */
export function authSecret(): string {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) {
    throw new Error("AUTH_SECRET must be set (≥16 chars) in production.");
  }
  return "dev-only-insecure-secret-change-me";
}

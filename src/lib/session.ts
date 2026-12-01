import { createHmac, timingSafeEqual } from "node:crypto";

export const cookieName = "campusly_session";
const secret = process.env.SESSION_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "campusly-local-development-secret-change-before-deployment");

export function credentialsMatch(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL ?? (process.env.NODE_ENV === "production" ? "" : "admin@campusly.local");
  const expectedPassword = process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === "production" ? "" : "campus123");
  if (!expectedEmail || !expectedPassword) return false;
  return safeEqual(email.trim().toLowerCase(), expectedEmail.toLowerCase()) && safeEqual(password, expectedPassword);
}
export function createSessionToken() { const expires = String(Date.now() + 7 * 24 * 60 * 60 * 1000); return `${expires}.${signature(expires)}`; }
export async function isAuthenticated(cookieStore: { get(name: string): { value: string } | undefined }) {
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return false;
  const [expires, providedSignature] = token.split(".");
  if (!expires || !providedSignature || Number(expires) <= Date.now()) return false;
  return safeEqual(providedSignature, signature(expires));
}
function signature(value: string) {
  if (!secret) throw new Error("Set SESSION_SECRET before production deployment.");
  return createHmac("sha256", secret).update(value).digest("hex");
}
function safeEqual(value: string, expected: string) { const left = Buffer.from(value); const right = Buffer.from(expected); return left.length === right.length && timingSafeEqual(left, right); }

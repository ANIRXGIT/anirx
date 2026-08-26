import { createHmac, randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";

/**
 * VAULT CRYPTO — standard-library only. No secrets in client code:
 * everything in this module is server-only (imported by API routes
 * and server components, never by client components).
 */

/** scrypt password hashing — format: scrypt$<saltHex>$<hashHex> */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Opaque session token; the HMAC binds it to the server secret. */
export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function signToken(token: string, secret: string): string {
  if (!secret) throw new Error("SESSION_SECRET is required for vault sessions");
  const mac = createHmac("sha256", secret).update(token).digest("base64url");
  return `${token}.${mac}`;
}

export function verifySignedToken(signed: string, secret: string): string | null {
  const dot = signed.lastIndexOf(".");
  if (dot <= 0) return null;
  const token = signed.slice(0, dot);
  const mac = signed.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(token).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  return timingSafeEqual(a, b) ? token : null;
}

import { vaultEnv, isDevAuth, OTP_TTL_MS, SESSION_TTL_MS, MAX_LOGIN_ATTEMPTS, LOCKOUT_MS } from "./config";
import { newSessionToken, sha256, signToken, verifyPassword, verifySignedToken } from "./crypto";
import { getStore } from "./store";

/**
 * VAULT AUTH — server-side sessions only. The cookie carries an opaque,
 * HMAC-signed token; the store keeps the token hash with expiry. Every
 * protected route and API handler re-verifies against the store — the
 * cookie alone is never trusted as authorization.
 */

export const SESSION_COOKIE = "anirx_vault_session";

export interface SessionInfo {
  email: string;
}

function owner() {
  return getStore().load().users[0];
}

export function createSession(): string {
  const env = vaultEnv();
  const token = newSessionToken();
  const tokenHash = sha256(token);
  getStore().mutate((d) => {
    d.sessions[tokenHash] = {
      tokenHash,
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    // opportunistic cleanup of expired sessions/otps
    const now = Date.now();
    for (const [k, s] of Object.entries(d.sessions)) if (s.expiresAt < now) delete d.sessions[k];
    for (const [k, o] of Object.entries(d.otps)) if (o.expiresAt < now) delete d.otps[k];
  });
  return signToken(token, env.sessionSecret || "dev-insecure-secret");
}

export function getSession(signedCookie: string | undefined): SessionInfo | null {
  if (!signedCookie) return null;
  const env = vaultEnv();
  const secret = env.sessionSecret;
  if (!secret) return null; // fail closed without a real secret
  const token = verifySignedToken(signedCookie, secret);
  if (!token) return null;
  const tokenHash = sha256(token);
  const rec = getStore().load().sessions[tokenHash];
  if (!rec || rec.expiresAt < Date.now()) return null;
  return { email: owner().email };
}

export function revokeSession(signedCookie: string | undefined): void {
  if (!signedCookie) return;
  const env = vaultEnv();
  try {
    const token = verifySignedToken(signedCookie, env.sessionSecret);
    if (!token) return;
    const tokenHash = sha256(token);
    getStore().mutate((d) => {
      delete d.sessions[tokenHash];
    });
  } catch {
    /* invalid cookie — nothing to revoke */
  }
}

export type LoginResult =
  | { ok: true; otpRequired: true }
  | { ok: false; error: string; lockedForMs?: number };

export function attemptLogin(email: string, password: string): LoginResult {
  const user = owner();
  const key = email.trim().toLowerCase();
  const d = getStore().load();

  const throttle = d.throttle[key] ?? { failedCount: 0, lockedUntil: null };
  if (throttle.lockedUntil && throttle.lockedUntil > Date.now()) {
    return { ok: false, error: "LOCKED", lockedForMs: throttle.lockedUntil - Date.now() };
  }

  const emailOk = key === user.email;
  const passOk = !!user.passwordHash && verifyPassword(password, user.passwordHash);

  if (!emailOk || !passOk) {
    getStore().mutate((store) => {
      const t = store.throttle[key] ?? { failedCount: 0, lockedUntil: null };
      t.failedCount += 1;
      if (t.failedCount >= MAX_LOGIN_ATTEMPTS) {
        t.lockedUntil = Date.now() + LOCKOUT_MS;
        t.failedCount = 0;
      }
      store.throttle[key] = t;
    });
    return { ok: false, error: "INVALID_CREDENTIALS" };
  }

  getStore().mutate((store) => {
    delete store.throttle[key];
  });

  issueOtp(user.email);
  return { ok: true, otpRequired: true };
}

export function issueOtp(email: string): string {
  const code = String(cryptoRandomInt(0, 1_000_000)).padStart(6, "0");
  const codeHash = sha256(code);
  getStore().mutate((d) => {
    // single active OTP per email
    for (const [k, o] of Object.entries(d.otps)) if (o.email === email) delete d.otps[k];
    d.otps[codeHash] = {
      email,
      codeHash,
      issuedAt: Date.now(),
      expiresAt: Date.now() + OTP_TTL_MS,
      consumed: false,
    };
  });
  deliverOtp(email, code);
  return code;
}

/** Mail provider seam — ConsoleMailProvider now; Resend/SMTP adapter later. */
let lastDevOtp: string | undefined;

export function getLastDevOtp(): string | undefined {
  return isDevAuth() ? lastDevOtp : undefined;
}

export function deliverOtp(email: string, code: string): void {
  console.info(`[VAULT][OTP] ${email} → ${code}`);
  if (isDevAuth()) lastDevOtp = code;
}

export function consumeOtp(email: string, code: string): boolean {
  const codeHash = sha256(code.trim());
  let valid = false;
  getStore().mutate((d) => {
    const rec = d.otps[codeHash];
    if (rec && !rec.consumed && rec.email === email.toLowerCase() && rec.expiresAt > Date.now()) {
      rec.consumed = true;
      valid = true;
    }
  });
  return valid;
}

function cryptoRandomInt(min: number, max: number): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return min + (buf[0] % (max - min));
}

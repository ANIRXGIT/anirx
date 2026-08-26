import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { vaultEnv } from "./config";
import type { VaultData } from "./store";

/**
 * STATELESS DEMO DRIVER (VAULT_DATA_DRIVER=cookie)
 *
 * For environments with no database credentials (e.g. an isolated
 * preview): the whole Vault document travels with the keeper in a
 * single AES-256-GCM–encrypted cookie, keyed by SESSION_SECRET.
 * Tamper-proof and server-verified, but per-browser and size-capped —
 * demo scope only. Production persistence = file driver locally,
 * Postgres adapter with DATABASE_URL in production.
 */

export const STATE_COOKIE = "anirx_vault_state";

/** Keep the cookie under the ~4KB browser limit (base64 inflates ~4/3). */
export function slimForCookie(d: VaultData): VaultData {
  const now = Date.now();
  const slimTask = (t: (typeof d.tasks)[number]) => ({
    ...t,
    title: t.title.slice(0, 60),
    description: undefined, // optional prose never travels in the cookie
  });
  const slimCheckin = (c: (typeof d.checkins)[string]) => ({
    ...c,
    didToday: c.didToday.slice(0, 120),
    wentWell: c.wentWell.slice(0, 120),
    wentBadly: c.wentBadly.slice(0, 120),
    felt: c.felt.slice(0, 120),
    changeTomorrow: c.changeTomorrow.slice(0, 120),
  });

  let ledgerKeep = d.ledger.length;
  let checkinKeep = Object.keys(d.checkins).length;
  const build = (): VaultData => ({
    ...d,
    sessions: Object.fromEntries(Object.entries(d.sessions).filter(([, s]) => s.expiresAt > now).slice(-3)),
    otps: Object.fromEntries(Object.entries(d.otps).filter(([, o]) => o.expiresAt > now && !o.consumed).slice(-2)),
    throttle: Object.fromEntries(Object.entries(d.throttle).filter(([, t]) => (t.lockedUntil ?? 0) > now)),
    tasks: d.tasks.map(slimTask),
    ledger: d.ledger.slice(-ledgerKeep),
    checkins: Object.fromEntries(Object.entries(d.checkins).slice(-checkinKeep).map(([k, c]) => [k, slimCheckin(c)])),
  });

  // Hard safety: shed oldest history until the encrypted cookie fits.
  let out = build();
  while (encryptRaw(out).length > 3800 && (ledgerKeep > 1 || checkinKeep > 0)) {
    if (ledgerKeep > 1) ledgerKeep = Math.max(1, ledgerKeep - 2);
    if (checkinKeep > 0) checkinKeep -= 1;
    out = build();
  }
  return out;
}

function key(): Buffer {
  const secret = vaultEnv().sessionSecret;
  if (!secret) throw new Error("SESSION_SECRET required for the cookie demo driver");
  return createHash("sha256").update(secret).digest();
}

function encryptRaw(d: VaultData): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const json = JSON.stringify(d);
  const enc = Buffer.concat([cipher.update(json, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}

/** Slim to size, then encrypt. */
export function encryptState(d: VaultData): string {
  return encryptRaw(slimForCookie(d));
}

export function decryptState(payload: string | undefined): VaultData | null {
  if (!payload) return null;
  try {
    const [ivS, tagS, dataS] = payload.split(".");
    if (!ivS || !tagS || !dataS) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(ivS, "base64url"));
    decipher.setAuthTag(Buffer.from(tagS, "base64url"));
    const json = Buffer.concat([decipher.update(Buffer.from(dataS, "base64url")), decipher.final()]).toString("utf8");
    return JSON.parse(json) as VaultData;
  } catch {
    return null; // tampered or stale — fail closed
  }
}

/** Read the keeper's state (RSC-safe: read-only). */
export async function readCookieState(): Promise<VaultData | null> {
  const store = await cookies();
  return decryptState(store.get(STATE_COOKIE)?.value);
}

/** Write the keeper's state — callable ONLY inside route handlers. */
export async function writeCookieState(d: VaultData): Promise<void> {
  const store = await cookies();
  store.set(STATE_COOKIE, encryptState(d), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

/**
 * VAULT CONFIGURATION — the single place where system constants live.
 * Nothing here is a secret; secrets come from environment variables only.
 */

export const TASK_CATEGORIES = [
  "health",
  "gym",
  "study",
  "coding",
  "project",
  "editing",
  "filmmaking",
  "personal",
  "habit",
  "admin",
] as const;

export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<TaskCategory, string> = {
  health: "HEALTH",
  gym: "GYM",
  study: "STUDY",
  coding: "CODE",
  project: "PROJECT",
  editing: "EDIT",
  filmmaking: "FILM",
  personal: "PERSONAL",
  habit: "HABIT",
  admin: "ADMIN",
};

export const TASK_PRIORITIES = ["normal", "high", "critical"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

/** Default daily reward pool in ₹. Configurable at runtime via Settings. */
export const DEFAULT_DAILY_POOL = 100;

/** OTP lifetime and login throttling. */
export const OTP_TTL_MS = 10 * 60 * 1000;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_MS = 15 * 60 * 1000;

export function vaultEnv() {
  return {
    /** "dev" enables the isolated development auth flow. Anything else = production rules. */
    authMode: process.env.VAULT_AUTH_MODE === "dev" ? ("dev" as const) : ("production" as const),
    sessionSecret: process.env.SESSION_SECRET ?? "",
    ownerEmail: process.env.VAULT_OWNER_EMAIL ?? "",
    /** Dev-mode only plaintext password. Production uses VAULT_OWNER_PASSWORD_HASH. */
    devPassword: process.env.VAULT_OWNER_PASSWORD ?? "",
    passwordHashHex: process.env.VAULT_OWNER_PASSWORD_HASH ?? "",
    /** Empty default lets the store resolve the right dir per environment. */
    dataDir: process.env.VAULT_DATA_DIR ?? "",
    timezone: process.env.VAULT_TIMEZONE ?? "Asia/Kolkata",
  };
}

/**
 * Development mode may never activate implicitly: it requires the explicit
 * opt-in above AND must never carry real credentials.
 */
export function isDevAuth() {
  return vaultEnv().authMode === "dev";
}

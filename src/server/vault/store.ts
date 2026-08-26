import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_DAILY_POOL, vaultEnv } from "./config";
import { hashPassword } from "./crypto";

/**
 * VAULT STORE — the private system's persistence.
 *
 * v1 driver: a single JSON document with atomic writes. Every read/write
 * goes through this module; higher layers (data.ts) never touch files.
 * A future Postgres adapter implements the same surface in data.ts —
 * no route or UI changes required.
 *
 * The data directory is gitignored and never deployed publicly.
 */

export interface VaultUser {
  id: "owner";
  email: string;
  passwordHash: string;
  createdAt: number;
}

export interface SessionRecord {
  tokenHash: string;
  createdAt: number;
  expiresAt: number;
}

export interface OtpRecord {
  email: string;
  codeHash: string;
  issuedAt: number;
  expiresAt: number;
  consumed: boolean;
}

export interface LoginThrottle {
  failedCount: number;
  lockedUntil: number | null;
}

export type TaskStatus = "pending" | "completed";
export type TaskCategory =
  | "health" | "gym" | "study" | "coding" | "project"
  | "editing" | "filmmaking" | "personal" | "habit" | "admin";

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: "normal" | "high" | "critical";
  /** Compulsory task — supports larger penalties later via weight. */
  required: boolean;
  status: TaskStatus;
  /** YYYY-MM-DD in the owner's timezone. */
  scheduledDate: string;
  /**
   * Reward snapshot in ₹, derived deterministically from the day's pool
   * and task weights at scheduling time. Stored so reward history stays
   * auditable even if the pool changes later.
   */
  rewardValue: number;
  weight: number;
  createdAt: number;
  completedAt?: number;
  /** Explicit rollover lineage. */
  rolledFromId?: string;
  rolloverCount: number;
  seeded?: boolean;
}

export interface LedgerEntry {
  id: string;
  date: string;
  taskId: string;
  taskTitle: string;
  amount: number;
  reason: "task_completed";
  at: number;
}

export interface DailyCheckIn {
  date: string;
  didToday: string;
  productivity: 1 | 2 | 3 | 4 | 5;
  wentWell: string;
  wentBadly: string;
  felt: string;
  changeTomorrow: string;
  updatedAt: number;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  horizon: "primary";
  active: boolean;
  createdAt: number;
}

export interface VaultSettings {
  dailyRewardPool: number;
}

export interface VaultData {
  version: 1;
  settings: VaultSettings;
  users: VaultUser[];
  sessions: Record<string, SessionRecord>; // by tokenHash
  otps: Record<string, OtpRecord>; // by codeHash
  throttle: Record<string, LoginThrottle>; // by email
  tasks: Task[];
  ledger: LedgerEntry[];
  checkins: Record<string, DailyCheckIn>; // by date
  goals: Goal[];
}

function initialData(): VaultData {
  const env = vaultEnv();
  const now = Date.now();
  const ownerEmail = env.ownerEmail || "keeper@anirx.in";
  const initialPassword =
    !env.passwordHashHex && env.devPassword ? env.devPassword : "";
  return {
    version: 1,
    settings: { dailyRewardPool: DEFAULT_DAILY_POOL },
    users: [
      {
        id: "owner",
        email: ownerEmail.toLowerCase(),
        passwordHash:
          env.passwordHashHex ||
          (initialPassword ? hashPassword(initialPassword) : ""),
        createdAt: now,
      },
    ],
    sessions: {},
    otps: {},
    throttle: {},
    tasks: [],
    ledger: [],
    checkins: {},
    goals: [],
  };
}

export class Store {
  private dir: string;
  private file: string;
  private cache: VaultData | null = null;

  constructor(dir?: string) {
    const configured = dir ?? vaultEnv().dataDir;
    // Vercel serverless functions can only write to /tmp — the store
    // becomes instance-local there (preview/demo scope). Production
    // persistence arrives with the Postgres adapter (see docs).
    this.dir =
      configured && configured.length > 0
        ? configured
        : process.env.VERCEL === "1"
          ? "/tmp/anirx-vault-data"
          : ".vault-data";
    this.file = join(this.dir, "vault.json");
  }

  load(): VaultData {
    if (this.cache) return this.cache;
    if (!existsSync(this.file)) {
      this.cache = initialData();
      this.persist();
    } else {
      this.cache = JSON.parse(readFileSync(this.file, "utf8")) as VaultData;
    }
    return this.cache;
  }

  persist(): void {
    if (!this.cache) return;
    mkdirSync(this.dir, { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.cache, null, 2), "utf8");
    renameSync(tmp, this.file); // atomic on same volume
  }

  mutate<T>(fn: (d: VaultData) => T): T {
    const d = this.load();
    const result = fn(d);
    this.persist();
    return result;
  }
}

const globalStore = globalThis as unknown as {
  __anirxVaultStore?: Store;
  __anirxVaultCookieStore?: CookieStore;
};

/** Singleton per server instance. */
export function getStore(): Store | CookieStore {
  if (dataDriver() === "cookie") {
    if (!globalStore.__anirxVaultCookieStore) {
      globalStore.__anirxVaultCookieStore = new CookieStore();
    }
    return globalStore.__anirxVaultCookieStore;
  }
  if (!globalStore.__anirxVaultStore) {
    globalStore.__anirxVaultStore = new Store();
  }
  return globalStore.__anirxVaultStore;
}

/* ============================================================
   DRIVER SELECTION + STATELESS COOKIE RUNTIME
   VAULT_DATA_DRIVER=cookie → the Vault document lives in an
   AES-256-GCM cookie (no database credentials required — demo/
   preview scope). See cookieStore.ts + docs/vault-architecture.md.
   ============================================================ */

import { readCookieState } from "./cookieStore";

export function dataDriver(): "file" | "cookie" {
  return process.env.VAULT_DATA_DRIVER === "cookie" ? "cookie" : "file";
}

const cookieRuntime = globalThis as unknown as {
  __anirxCookieState?: VaultData | null;
  __anirxCookieDirty?: boolean;
};

/**
 * Load the keeper's state into the request-scoped runtime.
 * Call at the top of every vault page/route (they are async anyway).
 */
export async function primeStore(): Promise<void> {
  if (dataDriver() !== "cookie") return;
  cookieRuntime.__anirxCookieState = await readCookieState();
  cookieRuntime.__anirxCookieDirty = false;
}

/**
 * Persist the runtime state to the cookie. Callable ONLY from route
 * handlers (RSC renders cannot set cookies); no-ops elsewhere.
 */
export async function flushStore(): Promise<void> {
  if (dataDriver() !== "cookie") return;
  if (!cookieRuntime.__anirxCookieDirty || !cookieRuntime.__anirxCookieState) return;
  try {
    await import("./cookieStore").then((m) => m.writeCookieState(cookieRuntime.__anirxCookieState!));
    cookieRuntime.__anirxCookieDirty = false;
  } catch {
    /* RSC context — state stays request-local */
  }
}

export class CookieStore {
  load(): VaultData {
    if (!cookieRuntime.__anirxCookieState) {
      // Not primed (or first visit): fresh defaults, nothing persisted
      // until an API route flushes after a real mutation.
      const fresh = initialData();
      cookieRuntime.__anirxCookieState = fresh;
    }
    return cookieRuntime.__anirxCookieState;
  }

  persist(): void {
    cookieRuntime.__anirxCookieDirty = true;
  }

  mutate<T>(fn: (d: VaultData) => T): T {
    const d = this.load();
    const result = fn(d);
    this.persist();
    return result;
  }
}

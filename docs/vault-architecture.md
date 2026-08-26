# THE VAULT — PRIVATE SYSTEM ARCHITECTURE (ANIERA)

Foundation phase. The public site is untouched; `/vault` becomes the real
threshold into a session-gated private system.

---

## Data layer — driver pattern

**WHAT** — `src/server/vault/store.ts` selects a driver via
`VAULT_DATA_DRIVER`:

- **`file`** (default): typed JSON document with atomic writes
  (tmp+rename) in `VAULT_DATA_DIR` (default `.vault-data/`, gitignored).
  Full-fidelity persistence for local development.
- **`cookie`**: stateless demo driver for environments with no database
  credentials (e.g. isolated previews). The whole Vault document travels
  in one AES-256-GCM–encrypted cookie keyed by `SESSION_SECRET`
  (`cookieStore.ts`). Tamper-proof and server-verified, but per-browser
  and size-managed (~4KB browser ceiling: descriptions dropped, ledger
  capped, oldest check-ins shed). Clearly demo scope.

**WHY** — zero external dependencies to run; the repository surface
(`data.ts`) is the seam: a Postgres/Neon adapter implements the same
functions for production without touching routes or UI.

**Production path (documented, not built):** `DATABASE_URL` + adapter —
tables map 1:1: `users(email unique, password_hash)`,
`sessions(token_hash pk, expires_at)`,
`otps(code_hash pk, email, expires_at, consumed)`,
`tasks(id pk, scheduled_date, status, reward_value, weight, …)`,
`ledger(id pk, date, task_id, amount, reason, at)`,
`checkins(date pk, …)`, `goals(id pk, horizon, active, …)`,
`settings(key, value)`.

## Auth — server-side only

- **Password**: scrypt (`crypto.scryptSync`), stored as `scrypt$salt$hash`.
- **Email OTP**: 6-digit code, SHA-256 at rest, 10-minute TTL, single use,
  one active per email. Delivery via `deliverOtp()` seam (console now,
  Resend/SMTP adapter later).
- **Session**: opaque 32-byte token, HMAC-signed with `SESSION_SECRET`,
  stored as hash server-side, httpOnly/SameSite=Lax/Secure cookie, 30-day TTL.
- **Boundaries**: `/vault` root is the gate (authed keepers are redirected to
  `/vault/today`); every `/vault/*` subroute renders through
  `src/app/vault/(system)/layout.tsx`, which re-verifies the session against
  the store and redirects otherwise. Every API handler re-verifies too —
  the cookie is never trusted as authorization by itself. Pages are
  `force-dynamic`, so private data never enters static HTML.
- **Throttling**: 5 failed logins → 15-minute lockout per email.
- **Fail-closed**: without `SESSION_SECRET` no session can be created or
  verified.
- **DEV MODE**: only when `VAULT_AUTH_MODE=dev` — the OTP is surfaced in the
  login response and a DEV MODE badge shows in the shell. It can never
  activate implicitly, and production credentials use the hash variable.

## Reward model — deterministic + auditable

- `settings.dailyRewardPool` (default ₹100) — configurable in Settings.
- A day's pool is divided across that day's **pending** tasks proportional
  to `weight` (required tasks default to weight 2). The last task absorbs
  rounding remainders (`rebalanceDay`).
- Each task stores its `rewardValue` snapshot at scheduling time; changing
  the pool re-derives **pending** tasks for that date only — completed
  history is immutable.
- Every completion appends a `ledger` entry (`task_completed`, amount,
  task, date, timestamp); reopening a task removes its entry. Therefore
  `earned(date) = Σ ledger(date)` is always exactly reproducible.
- **Rollover** is explicit: creates a new task for the next date with
  `rolledFromId` lineage and `rolloverCount++`; the original remains as
  the record of the skipped day. The future penalty model plugs into
  `weight` + ledger without schema changes.
- **Streak**: consecutive days (ending today) where every required task
  scheduled was completed. Pure function in `rewards.ts`.

## API — the future mobile contract

REST under `/api/vault/*`, JSON, cookie-authenticated now / token later:

```
POST /api/vault/auth/login     {email,password} → {otpRequired, devCode?}
POST /api/vault/auth/verify    {email,code}     → session cookie
POST /api/vault/auth/logout
POST /api/vault/tasks          {title,category,priority?,required?,date?}
PATCH /api/vault/tasks/[id]    {action: complete|reopen|rollover|delete}
PATCH /api/vault/settings      {dailyRewardPool}
PUT  /api/vault/checkin        {date?, didToday, productivity, …}
```

Categories/priorities come from `src/server/vault/config.ts` — the single
config layer shared by API validation and UI selects.

## Route map

```
/vault                 gate (staged intro → password → OTP)
/vault/(system)/layout session guard + ANIERA shell (rail / mobile tabs)
/vault/today           dashboard: pool, earned, completion, streak, goal,
                       today's tasks, daily check-in
/vault/tasks           full schedule + today's ledger
/vault/settings        pool config + access info
/vault/{log,goals,planning,health,gym,money}   reserved module stubs
```

## Deliberately NOT in this phase

Gym/health analytics, AI photo analysis, calorie calculators, advanced
penalties, weekly reports, biometrics, push, APK. The data model reserves
space (weights, ledger reasons, check-in fields) so they slot in without
migrations of history.

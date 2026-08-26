import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

/**
 * Module stub — the architecture exists, the module does not yet.
 * Honest placeholder: names the phase, promises nothing.
 */
export function ModuleStub({ name, note }: { name: string; note?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <header>
        <p className="vn-label">{name}</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          MODULE OFFLINE
        </h1>
      </header>
      <section className="vn-panel flex flex-col items-center justify-center gap-3 p-14 text-center">
        <span aria-hidden className="block h-[8px] w-[8px] rotate-45 border border-[var(--vn-faint)]" />
        <p className="font-mono text-[10px] tracking-[0.35em] text-[var(--vn-faint)]">
          RESERVED — FOUNDATION PHASE
        </p>
        {note && <p className="max-w-[46ch] font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[var(--vn-dim)]">{note}</p>}
      </section>
    </div>
  );
}

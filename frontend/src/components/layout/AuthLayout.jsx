
import { CalendarDays, Sparkles, ShieldCheck } from "lucide-react";

export default function AuthLayout({ children, subtitle }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary-light/60 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />

      {/* Authentication container */}
      <div className="relative z-10 w-full max-w-[520px]">

        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-[var(--ef-primary-foreground)] shadow-[var(--ef-shadow-md)]">
            <CalendarDays size={30} strokeWidth={2} />
          </div>

          <div className="mb-2 flex items-center justify-center gap-2">
            <Sparkles size={14} className="text-primary" />

            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ef-text-muted)]">
              Your Event Workspace
            </span>

            <Sparkles size={14} className="text-primary" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--ef-text-primary)]">
            EventFlow
          </h1>

          <p className="mt-2 text-sm text-[var(--ef-text-secondary)]">
            {subtitle}
          </p>
        </div>

        {/* Authentication card */}
        <div className="overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-6 shadow-[var(--ef-shadow-lg)] sm:p-9">

          {/* Top accent */}
          <div className="mb-7 flex items-center gap-2">
            <span className="h-1 w-10 rounded-full bg-primary" />
            <span className="h-1 w-3 rounded-full bg-secondary" />
            <span className="h-1 w-2 rounded-full bg-[var(--ef-border)]" />
          </div>

          {children}
        </div>

        {/* Trust footer */}
        <div className="mt-7 flex items-center justify-center gap-2 text-center">
          <ShieldCheck
            size={15}
            className="text-[var(--ef-text-muted)]"
          />

          <p className="text-[11px] text-[var(--ef-text-muted)]">
            EventFlow Organization Platform
          </p>
        </div>

        <p className="mt-2 text-center text-[10px] text-[var(--ef-text-muted)]">
          Create. Organize. Experience.
        </p>
      </div>
    </main>
  );
}


export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-primary",
  iconBackground = "bg-primary-light",
  loading = false,
}) {
  return (
    <div className="ef-card group rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--ef-shadow-md)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ef-text-muted)]">
            {title}
          </p>

          <h3 className="mt-4 text-3xl font-bold tracking-tight text-[var(--ef-text-primary)] tabular-nums">
            {loading ? (
              <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-[var(--ef-surface-muted)]" />
            ) : (
              value
            )}
          </h3>
        </div>

        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${iconBackground}`}
          >
            <Icon size={22} strokeWidth={1.9} className={iconColor} />
          </div>
        )}
      </div>

      {description && (
        <p className="mt-4 text-xs leading-relaxed text-[var(--ef-text-muted)]">
          {description}
        </p>
      )}
    </div>
  );
}

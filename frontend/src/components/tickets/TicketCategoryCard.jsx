
import {
  Ticket,
  CalendarDays,
  Users,
  IndianRupee,
  Pencil,
  CircleCheck,
  CircleX,
} from "lucide-react";


const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function TicketCategoryCard({
  category,
  onEdit,
}) {
  const capacity = Number(category.capacity || 0);
  const soldCount = Number(category.soldCount || 0);
  const available = Math.max(capacity - soldCount, 0);
  const soldPercentage = capacity
    ? Math.min((soldCount / capacity) * 100, 100)
    : 0;

  const isActive = category.status === "active";

  return (
    <article className="ef-card rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--ef-shadow-md)] sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Ticket size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-[var(--ef-text-primary)]">
              {category.name}
            </h3>

            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Ticket Category
            </p>
          </div>
        </div>

        <span
          className={
            isActive
              ? "ef-badge ef-badge-success"
              : "ef-badge ef-badge-danger"
          }
        >
          {category.status}
        </span>
      </div>

      {/* Description */}
      <p className="mt-5 min-h-10 text-sm leading-relaxed text-[var(--ef-text-secondary)]">
        {category.description || "No description provided."}
      </p>

      {/* Price */}
      <div className="mt-5 rounded-xl bg-[var(--ef-surface-muted)] p-4">
        <p className="text-xs font-medium text-[var(--ef-text-muted)]">
          Ticket Price
        </p>

        <div className="mt-1 flex items-center gap-1 text-2xl font-bold text-[var(--ef-text-primary)]">
          <IndianRupee size={21} />
          {Number(category.price) === 0
            ? "0"
            : Number(category.price).toLocaleString("en-IN")}
        </div>

        {Number(category.price) === 0 && (
          <span className="text-xs font-semibold text-[var(--ef-color-success,var(--ef-success))]">
            Free registration
          </span>
        )}
      </div>

      {/* Capacity */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ef-text-primary)]">
            <Users size={16} />
            Ticket Sales
          </div>

          <span className="text-xs font-semibold text-[var(--ef-text-secondary)]">
            {soldCount} / {capacity}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[var(--ef-surface-muted)]">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${soldPercentage}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-xs text-[var(--ef-text-muted)]">
          <span>{soldPercentage.toFixed(0)}% sold</span>
          <span>{available} available</span>
        </div>
      </div>

      {/* Sales period */}
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--ef-border)] pt-4">
        <div>
          <p className="text-xs text-[var(--ef-text-muted)]">
            Sales Start
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--ef-text-primary)]">
            <CalendarDays size={14} />
            {formatDate(category.salesStart)}
          </div>
        </div>

        <div>
          <p className="text-xs text-[var(--ef-text-muted)]">
            Sales End
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--ef-text-primary)]">
            <CalendarDays size={14} />
            {formatDate(category.salesEnd)}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-[var(--ef-border)] pt-4">
        <div className="flex items-center gap-1.5 text-xs text-[var(--ef-text-muted)]">
          {isActive ? (
            <CircleCheck size={15} className="text-[var(--ef-success)]" />
          ) : (
            <CircleX size={15} className="text-[var(--ef-danger)]" />
          )}

          {isActive ? "Available for sale" : "Not available for sale"}
        </div>

        <button
          type="button"
          onClick={() => onEdit?.(category)}
          className="ef-btn ef-btn-outline inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold"
        >
          <Pencil size={14} />
          Edit
        </button>
      </div>
    </article>
  );
}

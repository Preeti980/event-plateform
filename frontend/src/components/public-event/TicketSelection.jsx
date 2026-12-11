
import { CheckCircle2, Ticket, Users } from "lucide-react";

const TicketSelection = ({
  categories = [],
  selectedCategoryId,
  onSelect,
}) => {
  if (categories.length === 0) {
    return (
      <section className="ef-card p-6">
        <div className="py-6 text-center">
          <Ticket
            size={32}
            className="mx-auto text-[var(--ef-text-muted)]"
          />

          <h3 className="mt-3 font-semibold text-[var(--ef-text)]">
            No tickets available
          </h3>

          <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
            There are currently no available tickets for this event.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--ef-text)]">
          Choose your ticket
        </h2>

        <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
          Select one ticket category to continue.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((category) => {
          const isSelected =
            selectedCategoryId === category._id;

          const remainingSeats = Math.max(
            0,
            category.capacity - category.soldCount
          );

          return (
            <button
              key={category._id}
              type="button"
              onClick={() => onSelect(category._id)}
              aria-pressed={isSelected}
              className={`relative w-full rounded-2xl border p-5 text-left transition-all duration-200 ${
                isSelected
                  ? "border-[var(--ef-primary)] bg-[var(--ef-primary-light)] shadow-md"
                  : "border-[var(--ef-border)] bg-[var(--ef-surface)] shadow-sm hover:-translate-y-0.5 hover:shadow-md"
              }`}
            >
              {isSelected && (
                <CheckCircle2
                  size={21}
                  className="absolute right-4 top-4 text-[var(--ef-primary)]"
                />
              )}

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-[var(--ef-primary)]">
                  <Ticket size={21} />
                </div>

                <div className="min-w-0 pr-7">
                  <h3 className="font-semibold text-[var(--ef-text)]">
                    {category.name}
                  </h3>

                  <span className="text-xs text-[var(--ef-text-muted)]">
                    {category.status === "active"
                      ? "Available"
                      : "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-2xl font-bold text-[var(--ef-text)]">
                  {Number(category.price) === 0
                    ? "Free"
                    : `₹${Number(category.price).toLocaleString("en-IN")}`}
                </p>

                {category.description && (
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ef-text-muted)]">
                    {category.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-[var(--ef-border)] pt-4 text-xs text-[var(--ef-text-muted)]">
                <Users size={15} />

                <span>
                  {remainingSeats} seats remaining
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--ef-text)]">
                  {isSelected ? "Selected" : "Select ticket"}
                </span>

                {isSelected && (
                  <CheckCircle2
                    size={18}
                    className="text-[var(--ef-primary)]"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default TicketSelection;

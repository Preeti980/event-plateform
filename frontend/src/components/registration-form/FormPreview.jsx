
import { ClipboardList, CalendarDays, Ticket } from "lucide-react";
import FormFieldPreview from "./FormFieldPreview";

export default function FormPreview({
  title,
  eventName,
  fields = [],
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface-raised)] shadow-[var(--ef-shadow-md)]">
      {/* Preview Header */}
      <div className="border-b border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/60 px-5 py-4">
        <div className="flex items-center gap-2">
          <ClipboardList size={17} className="text-primary" />

          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ef-text-muted)]">
            Attendee Preview
          </span>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-5 sm:p-7">
        <div className="mb-7">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <Ticket size={23} />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)]">
            {title || "Event Registration"}
          </h2>

          <div className="mt-3 flex items-center gap-2 text-sm text-[var(--ef-text-muted)]">
            <CalendarDays size={15} />

            <span>{eventName || "Event Name"}</span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ef-text-secondary)]">
            Please complete the following information to register
            for this event.
          </p>
        </div>

        {/* Registration Fields */}
        {fields.length > 0 ? (
          <div className="space-y-5">
            {fields.map((field) => (
              <FormFieldPreview
                key={field._id || `${field.name}-${field.order}`}
                field={field}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/50 px-4 py-10 text-center">
            <ClipboardList
              size={28}
              className="mx-auto text-[var(--ef-text-muted)]"
            />

            <p className="mt-3 text-sm font-semibold text-[var(--ef-text-primary)]">
              No fields added yet
            </p>

            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Add registration fields to see your form preview.
            </p>
          </div>
        )}

        {/* Preview Submit Button */}
        <div className="mt-7 border-t border-[var(--ef-border)] pt-5">
          <button
            type="button"
            disabled
            className="ef-btn ef-btn-primary flex w-full items-center justify-center rounded-xl py-3 text-sm font-semibold opacity-90"
          >
            Register for Event
          </button>

          <p className="mt-3 text-center text-xs text-[var(--ef-text-muted)]">
            This is a preview. Attendees will submit their information
            on the published registration page.
          </p>
        </div>
      </div>
    </div>
  );
}

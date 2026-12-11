
import { CheckCircle2, CalendarDays, Ticket } from "lucide-react";

const RegistrationSuccess = ({
  registration,
  event,
  ticketCategory,
  onBackHome,
}) => {
  return (
    <div className="mx-auto max-w-2xl">
      <section className="ef-card overflow-hidden p-6 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--ef-success)]/10">
          <CheckCircle2
            size={36}
            className="text-[var(--ef-success)]"
          />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[var(--ef-text)] sm:text-3xl">
          Registration Successful!
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[var(--ef-text-muted)]">
          Your registration has been submitted successfully.
          We look forward to seeing you at the event.
        </p>

        <div className="mt-8 rounded-xl bg-[var(--ef-surface-muted)] p-5 text-left">
          <h2 className="font-semibold text-[var(--ef-text)]">
            Registration Details
          </h2>

          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <CalendarDays
                size={19}
                className="mt-0.5 text-[var(--ef-primary)]"
              />

              <div>
                <p className="text-xs text-[var(--ef-text-muted)]">
                  Event
                </p>
                <p className="font-medium text-[var(--ef-text)]">
                  {event?.name || "Event"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Ticket
                size={19}
                className="mt-0.5 text-[var(--ef-primary)]"
              />

              <div>
                <p className="text-xs text-[var(--ef-text-muted)]">
                  Ticket
                </p>
                <p className="font-medium text-[var(--ef-text)]">
                  {ticketCategory?.name || "Selected ticket"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-[var(--ef-text-muted)]">
                Registration ID
              </p>

              <p className="mt-1 break-all font-mono text-sm font-medium text-[var(--ef-text)]">
                {registration?._id || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--ef-text-muted)]">
                Registration Status
              </p>

              <span className="ef-badge ef-badge-success mt-2">
                {registration?.status || "confirmed"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="ef-btn ef-btn-primary mt-7 w-full sm:w-auto"
        >
          Back to Home
        </button>
      </section>
    </div>
  );
};

export default RegistrationSuccess;

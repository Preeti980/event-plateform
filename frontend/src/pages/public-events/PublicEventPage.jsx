
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getPublicEvent,
  getPublicTicketCategories,
} from "../../services/publicEvent.service";

import { getPublicRegistrationForm } from "../../services/registrationForm.service";
import { createAttendeeRegistration } from "../../services/registration.service";

import TicketSelection from "../../components/public-event/TicketSelection";
import DynamicRegistrationForm from "../../components/public-event/DynamicRegistrationForm";
import RegistrationSuccess from "../../components/public-event/RegistrationSuccess";

const PublicEventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [registrationForm, setRegistrationForm] = useState(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [answers, setAnswers] = useState({});

  const [registration, setRegistration] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch public event, tickets and registration form
  useEffect(() => {
    let isMounted = true;

    const loadRegistrationPage = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventData, ticketData, formData] = await Promise.all([
          getPublicEvent(eventId),
          getPublicTicketCategories(eventId),
          getPublicRegistrationForm(eventId),
        ]);

        if (!isMounted) return;

        setEvent(eventData);
        setCategories(ticketData);
        setRegistrationForm(formData);
      } catch (err) {
        if (!isMounted) return;

        console.error("Public registration page error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load this event. Please try again."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRegistrationPage();

    return () => {
      isMounted = false;
    };
  }, [eventId]);

  // Handle attendee registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!selectedCategoryId) {
      setError("Please select a ticket category.");
      return;
    }

    try {
      setSubmitting(true);

      const registrationData = {
        eventId,
        ticketCategoryId: selectedCategoryId,
        answers,
      };

      const result = await createAttendeeRegistration(registrationData);

      setRegistration(result);
    } catch (err) {
      console.error("Registration submission error:", err);

      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--ef-background)] p-6">
        <div className="text-center">
          <LoaderCircle
            size={36}
            className="mx-auto animate-spin text-[var(--ef-primary)]"
          />
          <p className="mt-4 text-sm text-[var(--ef-text-muted)]">
            Loading event details...
          </p>
        </div>
      </main>
    );
  }

  // Error or unavailable event
  if (error && !event) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--ef-background)] p-6">
        <div className="ef-card max-w-md p-8 text-center">
          <AlertCircle
            size={38}
            className="mx-auto text-[var(--ef-danger)]"
          />

          <h1 className="mt-4 text-xl font-bold text-[var(--ef-text)]">
            Event Unavailable
          </h1>

          <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="ef-btn ef-btn-primary mt-6"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  // Registration success
  if (registration) {
    return (
      <main className="min-h-screen bg-[var(--ef-background)] px-4 py-12">
        <RegistrationSuccess
          registration={registration}
          event={event}
          ticketCategory={categories.find(
            (category) => category._id === selectedCategoryId
          )}
          onBackHome={() => navigate("/")}
        />
      </main>
    );
  }

  const registrationClosed =
    event?.registrationStatus !== "open";

  const noTicketsAvailable = categories.length === 0;

  return (
    <main className="min-h-screen bg-[var(--ef-background)]">
      {/* Event Header */}
      <header className="border-b border-[var(--ef-border)] bg-[var(--ef-surface)]">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <span className="ef-badge ef-badge-info">
            {event?.category || "Event"}
          </span>

          <h1 className="mt-4 text-3xl font-bold text-[var(--ef-text)] sm:text-4xl">
            {event?.name || event?.title}
          </h1>

          {event?.description && (
            <p className="mt-3 max-w-3xl leading-relaxed text-[var(--ef-text-muted)]">
              {event.description}
            </p>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <CalendarDays
                size={20}
                className="text-[var(--ef-primary)]"
              />
              <span className="text-sm text-[var(--ef-text)]">
                {event?.eventDate
                  ? new Date(event.eventDate).toLocaleDateString()
                  : "Date to be announced"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Clock
                size={20}
                className="text-[var(--ef-primary)]"
              />
              <span className="text-sm text-[var(--ef-text)]">
                {event?.startTime || "--"} - {event?.endTime || "--"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <MapPin
                size={20}
                className="text-[var(--ef-primary)]"
              />
              <span className="text-sm text-[var(--ef-text)]">
                {event?.mode === "online"
                  ? "Online Event"
                  : event?.venue || "Venue to be announced"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Users
                size={20}
                className="text-[var(--ef-primary)]"
              />
              <span className="text-sm text-[var(--ef-text)]">
                Organized by {event?.organizer || "Event Organizer"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Registration Content */}
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[var(--ef-text)]">
            Register for this Event
          </h2>

          <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
            Select your ticket and provide the required information.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger)]/5 p-4">
            <AlertCircle
              size={20}
              className="mt-0.5 text-[var(--ef-danger)]"
            />
            <p className="text-sm text-[var(--ef-danger)]">
              {error}
            </p>
          </div>
        )}

        {registrationClosed ? (
          <div className="ef-card p-8 text-center">
            <h3 className="text-xl font-semibold text-[var(--ef-text)]">
              Registration is Closed
            </h3>
            <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
              Registration for this event is currently unavailable.
            </p>
          </div>
        ) : noTicketsAvailable ? (
          <div className="ef-card p-8 text-center">
            <h3 className="text-xl font-semibold text-[var(--ef-text)]">
              No Tickets Available
            </h3>
            <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
              There are currently no tickets available for this event.
            </p>
          </div>
        ) : !registrationForm ? (
          <div className="ef-card p-8 text-center">
            <h3 className="text-xl font-semibold text-[var(--ef-text)]">
              Registration Form Unavailable
            </h3>
            <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
              The organizer has not published a registration form yet.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Ticket Selection */}
            <TicketSelection
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelect={setSelectedCategoryId}
            />

            {/* Dynamic Registration Form */}
            <DynamicRegistrationForm
              fields={registrationForm.fields || []}
              answers={answers}
              onChange={setAnswers}
              disabled={submitting}
            />

            <div className="flex flex-col gap-3 border-t border-[var(--ef-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Please review your information before submitting.
              </p>

              <button
                type="submit"
                disabled={submitting || !selectedCategoryId}
                className="ef-btn ef-btn-primary flex items-center justify-center gap-2"
              >
                {submitting && (
                  <LoaderCircle size={17} className="animate-spin" />
                )}

                {submitting
                  ? "Submitting Registration..."
                  : "Complete Registration"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--ef-border)] bg-[var(--ef-surface)] px-4 py-6 text-center">
        <p className="text-xs text-[var(--ef-text-muted)]">
          Powered by EventFlow
        </p>
      </footer>
    </main>
  );
};

export default PublicEventPage;

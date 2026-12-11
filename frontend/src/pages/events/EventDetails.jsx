
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  User,
  Mail,
  Phone,
  Tag,
  Monitor,
  RefreshCw,
  Pencil,
  Lock,
  LockOpen,
  FileText,
  Building2,
  History,
  AlertCircle,
  ClipboardList,
  Send,
  CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import EditEventForm from "../../components/forms/EditEventForm";

// Status badge
function StatusBadge({ status }) {
  const styles = {
    draft: "ef-badge-warning",
    published: "ef-badge-success",
    cancelled: "ef-badge-danger",
    open: "ef-badge-success",
    closed: "ef-badge",
  };

  return (
    <span className={styles[status] || "ef-badge"}>
      {status || "Unknown"}
    </span>
  );
}

// Reusable event detail item
function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-primary">
        <Icon size={18} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-xs font-medium text-[var(--ef-text-muted)]">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-[var(--ef-text-primary)]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

// Reusable section heading
function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ef-surface-muted)] text-[var(--ef-text-secondary)]">
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div>
        <h3 className="text-base font-bold text-[var(--ef-text-primary)]">
          {title}
        </h3>

        {description && (
          <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// Date formatter
function formatEventDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Date and time formatter
function formatDateTime(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Reusable information card
function InformationCard({ children }) {
  return (
    <div className="ef-card rounded-2xl p-5 sm:p-6">
      {children}
    </div>
  );
}

export default function EventDetails() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showEditForm, setShowEditForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [updatingRegistration, setUpdatingRegistration] = useState(false);
  const [registrationError, setRegistrationError] = useState("");

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishSuccess, setPublishSuccess] = useState("");

  // Fetch event details
  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/events/${eventId}`, {
          signal: controller.signal,
        });

        setEvent(response.data.data);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve event details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => controller.abort();
  }, [eventId, refreshKey]);

  // Handle successful event update
  const handleEventUpdated = (updatedEvent) => {
    setEvent(updatedEvent);
    setShowEditForm(false);
    setRefreshKey((previous) => previous + 1);
  };

  // Publish event
  const handlePublishEvent = async () => {
    if (!event || publishing) return;

    const confirmed = window.confirm(
      `Are you sure you want to publish "${event.name}"?`
    );

    if (!confirmed) return;

    try {
      setPublishing(true);
      setPublishError("");
      setPublishSuccess("");

      const response = await api.patch(`/events/${eventId}/publish`);

      setEvent(response.data.data);

      setPublishSuccess(
        response.data.message || "Event published successfully!"
      );
    } catch (err) {
      setPublishError(
        err.response?.data?.message ||
          "Unable to publish event. Please complete all requirements."
      );
    } finally {
      setPublishing(false);
    }
  };

  // Open or close registrations
  const handleRegistrationToggle = async () => {
    if (!event || updatingRegistration) return;

    const newStatus =
      event.registrationStatus === "open" ? "closed" : "open";

    const action = newStatus === "closed" ? "close" : "open";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} registrations for "${event.name}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingRegistration(true);
      setRegistrationError("");

      const response = await api.patch(
        `/events/${eventId}/registration-status`,
        {
          registrationStatus: newStatus,
        }
      );

      setEvent((previous) => ({
        ...previous,
        registrationStatus: response.data.data.registrationStatus,
      }));
    } catch (err) {
      setRegistrationError(
        err.response?.data?.message ||
          "Unable to update registration status."
      );
    } finally {
      setUpdatingRegistration(false);
    }
  };

  // Navigate to registration form builder for this event
  const handleBuildRegistrationForm = () => {
    navigate(`/registration-forms?eventId=${event._id}`);
  };

  // Loading state
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ef-primary-light)] text-primary">
            <RefreshCw size={24} className="animate-spin" />
          </div>

          <div className="text-center">
            <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
              Loading event details
            </p>

            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Please wait while we retrieve your event.
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error || !event) {
    return (
      <DashboardLayout>
        <div className="ef-card mx-auto max-w-2xl rounded-2xl p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ef-danger-bg)] text-[var(--ef-danger)]">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[var(--ef-text-primary)]">
            Event not found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--ef-text-secondary)]">
            {error || "This event could not be found."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/events")}
            className="ef-btn ef-btn-primary mt-6"
          >
            <ArrowLeft size={16} />
            Back to Events
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <section className="mx-auto max-w-7xl space-y-6">

        {/* Back navigation */}
        <button
          type="button"
          onClick={() => navigate("/events")}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ef-text-secondary)] transition hover:text-primary"
        >
          <ArrowLeft
            size={17}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to Events
        </button>

        {/* Event header */}
        <div className="ef-card overflow-hidden rounded-2xl">
          <div className="h-1.5 bg-primary" />

          <div className="flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-start">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-primary">
                <CalendarDays size={17} />

                <span className="text-xs font-bold uppercase tracking-[0.12em]">
                  Event Overview
                </span>
              </div>

              <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-[var(--ef-text-primary)] sm:text-3xl">
                {event.name}
              </h1>

              <p className="mt-2 text-sm font-medium text-[var(--ef-text-secondary)]">
                {event.category}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <StatusBadge status={event.status} />
                <StatusBadge status={event.registrationStatus} />

                <span className="rounded-full border border-[var(--ef-border)] bg-[var(--ef-surface-muted)] px-3 py-1 text-xs font-medium capitalize text-[var(--ef-text-secondary)]">
                  {event.mode || "Not specified"}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap lg:justify-end">

              {/* Publish Event */}
              {event.status === "draft" && (
                <button
                  type="button"
                  onClick={handlePublishEvent}
                  disabled={publishing}
                  className="ef-btn ef-btn-primary justify-center disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {publishing ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}

                  {publishing ? "Publishing..." : "Publish Event"}
                </button>
              )}

              {/* Published status */}
              {event.status === "published" && (
                <span className="ef-btn ef-btn-secondary justify-center cursor-default">
                  <CheckCircle2 size={16} />
                  Event Published
                </span>
              )}

              {/* Build Registration Form */}
              <button
                type="button"
                onClick={handleBuildRegistrationForm}
                className="ef-btn ef-btn-secondary justify-center"
              >
                <ClipboardList size={16} />
                Build Registration Form
              </button>

              {/* Registration status */}
              <button
                type="button"
                onClick={handleRegistrationToggle}
                disabled={updatingRegistration}
                className={`ef-btn justify-center ${
                  event.registrationStatus === "open"
                    ? "ef-btn-outline"
                    : "ef-btn-secondary"
                }`}
              >
                {updatingRegistration ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : event.registrationStatus === "open" ? (
                  <Lock size={16} />
                ) : (
                  <LockOpen size={16} />
                )}

                {updatingRegistration
                  ? "Updating..."
                  : event.registrationStatus === "open"
                    ? "Close Registrations"
                    : "Open Registrations"}
              </button>

              {/* Edit Event */}
              <button
                type="button"
                onClick={() => setShowEditForm(true)}
                className="ef-btn ef-btn-primary justify-center"
              >
                <Pencil size={16} />
                Edit Event
              </button>
            </div>
          </div>
        </div>

        {/* Registration error */}
        {registrationError && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)] bg-[var(--ef-danger-bg)] px-4 py-3 text-sm text-[var(--ef-danger)]">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{registrationError}</p>
          </div>
        )}

        {/* Publishing error */}
        {publishError && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)] bg-[var(--ef-danger-bg)] px-4 py-3 text-sm text-[var(--ef-danger)]">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{publishError}</p>
          </div>
        )}

        {/* Publishing success */}
        {publishSuccess && (
          <div className="ef-card flex items-start gap-3 rounded-xl px-4 py-3 text-sm">
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0 text-[var(--ef-success)]"
            />
            <p className="text-[var(--ef-text-primary)]">
              {publishSuccess}
            </p>
          </div>
        )}

        {/* Description */}
        <InformationCard>
          <SectionHeading
            icon={FileText}
            title="About this Event"
            description="Overview and description of your event."
          />

          <p className="whitespace-pre-line text-sm leading-7 text-[var(--ef-text-secondary)]">
            {event.description || "No description provided."}
          </p>
        </InformationCard>

        {/* Event information */}
        <InformationCard>
          <SectionHeading
            icon={CalendarDays}
            title="Event Information"
            description="Date, schedule, location and event category."
          />

          <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              icon={CalendarDays}
              label="Event Date"
              value={formatEventDate(event.eventDate)}
            />

            <DetailItem
              icon={Clock}
              label="Event Time"
              value={`${event.startTime || "Not set"} - ${event.endTime || "Not set"}`}
            />

            <DetailItem
              icon={Tag}
              label="Category"
              value={event.category}
            />

            <DetailItem
              icon={Monitor}
              label="Event Mode"
              value={event.mode}
            />

            <DetailItem
              icon={MapPin}
              label="Venue"
              value={event.venue}
            />
          </div>
        </InformationCard>

        {/* Organizer information */}
        <InformationCard>
          <SectionHeading
            icon={Building2}
            title="Organizer Information"
            description="Contact details for the event organizer."
          />

          <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              icon={User}
              label="Organizer Name"
              value={event.organizerName}
            />

            <DetailItem
              icon={Mail}
              label="Organizer Email"
              value={event.organizerEmail}
            />

            <DetailItem
              icon={Phone}
              label="Organizer Phone"
              value={event.organizerPhone}
            />
          </div>
        </InformationCard>

        {/* Record information */}
        <InformationCard>
          <SectionHeading
            icon={History}
            title="Record Information"
            description="Creation and last modification details."
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[var(--ef-text-muted)]">
                Created At
              </p>

              <p className="mt-2 text-sm font-semibold text-[var(--ef-text-primary)]">
                {formatDateTime(event.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[var(--ef-text-muted)]">
                Last Updated
              </p>

              <p className="mt-2 text-sm font-semibold text-[var(--ef-text-primary)]">
                {formatDateTime(event.updatedAt)}
              </p>
            </div>
          </div>
        </InformationCard>
      </section>

      {/* Edit Event Modal */}
      {showEditForm && (
        <EditEventForm
          event={event}
          onClose={() => setShowEditForm(false)}
          onUpdated={handleEventUpdated}
        />
      )}
    </DashboardLayout>
  );
}

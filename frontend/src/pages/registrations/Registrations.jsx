
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Download,
  CalendarDays,
  
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  UserCheck,
  UserX,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Filter,
  X,
  Mail,
  Phone,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import api from "../../services/api";

import {
  getRegistrations,
  checkInAttendee,
  cancelRegistration,
  exportRegistrations,
} from "../../services/registration.service";

import { getTicketCategories } from "../../services/ticketCategory.service";

const initialFilters = {
  search: "",
  ticketCategoryId: "",
  status: "",
  checkedIn: "",
  from: "",
  to: "",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};


const getAttendeeName = (registration) => {
  const answers = registration.answers || {};

  return (
    answers.full_name ||
    answers.fullName ||
    answers.name ||
    "Unnamed Attendee"
  );
};

const getAttendeeEmail = (registration) => {
  const answers = registration.answers || {};

  return (
    answers.email_address ||
    answers.emailAddress ||
    answers.email ||
    ""
  );
};

const getAttendeePhone = (registration) => {
  const answers = registration.answers || {};

  return (
    answers.phone_number ||
    answers.phoneNumber ||
    answers.phone ||
    ""
  );
};


function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconBackground,
  iconColor,
}) {
  return (
    <div className="ef-card group rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--ef-shadow-md)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ef-text-muted)]">
            {title}
          </p>

          <p className="mt-4 text-3xl font-bold tracking-tight text-[var(--ef-text-primary)] tabular-nums">
            {value.toLocaleString("en-IN")}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBackground} ${iconColor}`}
        >
          <Icon size={22} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[var(--ef-text-muted)]">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const isConfirmed = status === "confirmed";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        isConfirmed
          ? "bg-[var(--ef-success-bg)] text-[var(--ef-success)]"
          : "bg-[var(--ef-danger-bg)] text-[var(--ef-danger)]"
      }`}
    >
      {isConfirmed ? (
        <CheckCircle2 size={13} />
      ) : (
        <XCircle size={13} />
      )}

      {isConfirmed ? "Confirmed" : "Cancelled"}
    </span>
  );
}

function CheckInBadge({ checkedIn }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        checkedIn
          ? "bg-[var(--ef-success-bg)] text-[var(--ef-success)]"
          : "bg-[var(--ef-warning-bg)] text-[var(--ef-warning)]"
      }`}
    >
      {checkedIn ? <UserCheck size={13} /> : <Clock size={13} />}

      {checkedIn ? "Checked In" : "Not Checked In"}
    </span>
  );
}

function AttendeeDetailsModal({ registration, onClose }) {
  if (!registration) return null;

  const answers = registration.answers || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Attendee details"
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface-raised)] shadow-[var(--ef-shadow-lg)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--ef-border)] p-5 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
              Registration Details
            </p>

            <h3 className="mt-1 text-lg font-bold text-[var(--ef-text-primary)]">
              {getAttendeeName(registration)}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-2 text-[var(--ef-text-muted)] hover:bg-[var(--ef-surface-muted)]"
          >
            <X size={19} />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--ef-surface-muted)] p-4">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Ticket Category
              </p>

              <p className="mt-1 font-semibold text-[var(--ef-text-primary)]">
                {registration.ticketCategory?.name || "Not available"}
              </p>
            </div>

            <div className="rounded-xl bg-[var(--ef-surface-muted)] p-4">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Ticket Price
              </p>

              <p className="mt-1 font-semibold text-[var(--ef-text-primary)]">
                ₹
                {Number(
                  registration.ticketCategory?.price || 0
                ).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-[var(--ef-surface-muted)] p-4">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Registration Status
              </p>

              <div className="mt-2">
                <StatusBadge status={registration.status} />
              </div>
            </div>

            <div className="rounded-xl bg-[var(--ef-surface-muted)] p-4">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Check-in Status
              </p>

              <div className="mt-2">
                <CheckInBadge checkedIn={registration.checkedIn} />
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-bold text-[var(--ef-text-primary)]">
              Attendee Information
            </h4>

            <div className="space-y-3">
              {Object.entries(answers).map(([key, value]) => (
                <div
                  key={key}
                  className="flex flex-col gap-1 border-b border-[var(--ef-border)] pb-3 sm:flex-row sm:justify-between"
                >
                  <span className="text-xs font-semibold capitalize text-[var(--ef-text-muted)]">
                    {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
                  </span>

                  <span className="break-words text-sm text-[var(--ef-text-primary)] sm:max-w-[60%] sm:text-right">
                    {value === null || value === undefined
                      ? "—"
                      : typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-bold text-[var(--ef-text-primary)]">
              Registration Timeline
            </h4>

            <div className="space-y-2 text-sm">
              <p className="text-[var(--ef-text-secondary)]">
                Registered: {formatDate(registration.createdAt)}
              </p>

              <p className="text-[var(--ef-text-secondary)]">
                Checked in: {formatDate(registration.checkedInAt)}
              </p>
            </div>
          </div>

          <p className="break-all text-xs text-[var(--ef-text-muted)]">
            Registration ID: {registration._id}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Registrations() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [categories, setCategories] = useState([]);
  const [registrations, setRegistrations] = useState([]);

  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const [pageError, setPageError] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedAttendee, setSelectedAttendee] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch organization events
  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");
        const eventList = response.data?.data?.events || [];

        if (!isMounted) return;

        setEvents(eventList);

        if (eventList.length > 0) {
          setSelectedEventId(String(eventList[0]._id));
          setLoadingCategories(true);
          setLoadingRegistrations(true);
        }
      } catch (error) {
        if (isMounted) {
          setPageError(
            error.response?.data?.message ||
              "Unable to load events."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingEvents(false);
        }
      }
    };

    fetchEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch ticket categories for selected event
  useEffect(() => {
    if (!selectedEventId) return;

    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const result = await getTicketCategories(selectedEventId);

        if (isMounted) {
          setCategories(Array.isArray(result) ? result : []);
        }
      } catch {
        if (isMounted) {
          setCategories([]);
        }
      } finally {
        if (isMounted) {
          setLoadingCategories(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, [selectedEventId]);

  // Fetch registrations for selected event and applied filters
  useEffect(() => {
    if (!selectedEventId) return;

    let isMounted = true;

    const fetchRegistrations = async () => {
      try {
        const result = await getRegistrations(
          selectedEventId,
          appliedFilters
        );

        if (isMounted) {
          setRegistrations(Array.isArray(result) ? result : []);
          setRegistrationError("");
        }
      } catch (error) {
        if (isMounted) {
          setRegistrations([]);
          setRegistrationError(
            error.response?.data?.message ||
              "Unable to load registrations."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingRegistrations(false);
        }
      }
    };

    fetchRegistrations();

    return () => {
      isMounted = false;
    };
  }, [selectedEventId, appliedFilters, refreshKey]);

  const selectedEvent = events.find(
    (event) => String(event._id) === selectedEventId
  );

  const confirmedCount = registrations.filter(
    (item) => item.status === "confirmed"
  ).length;

  const cancelledCount = registrations.filter(
    (item) => item.status === "cancelled"
  ).length;

  const checkedInCount = registrations.filter(
    (item) => item.checkedIn
  ).length;

  // Change selected event
  const handleEventChange = (e) => {
    const eventId = e.target.value;

    setSelectedEventId(eventId);
    setCategories([]);
    setRegistrations([]);
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setRegistrationError("");
    setSuccessMessage("");

    setLoadingCategories(Boolean(eventId));
    setLoadingRegistrations(Boolean(eventId));
  };

  // Change filter fields
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Apply filters
  const handleApplyFilters = (e) => {
    e.preventDefault();

    setLoadingRegistrations(true);
    setRegistrationError("");
    setSuccessMessage("");

    setAppliedFilters({ ...filters });
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setLoadingRegistrations(true);
    setRegistrationError("");
  };

  // Refresh current registrations
  const handleRefresh = () => {
    setLoadingRegistrations(true);
    setRegistrationError("");
    setRefreshKey((previous) => previous + 1);
  };

  // Check in attendee
  const handleCheckIn = async (registration) => {
    if (registration.status !== "confirmed") return;

    if (registration.checkedIn) return;

    const attendeeName = getAttendeeName(registration);

    const confirmed = window.confirm(
      `Check in ${attendeeName}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(registration._id);
      setRegistrationError("");
      setSuccessMessage("");

      await checkInAttendee(registration._id);

      setSuccessMessage(`${attendeeName} checked in successfully.`);
      setSelectedAttendee(null);

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setRegistrationError(
        error.response?.data?.message ||
          "Unable to check in attendee."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Cancel attendee registration
  const handleCancelRegistration = async (registration) => {
    if (registration.status !== "confirmed") return;

    const attendeeName = getAttendeeName(registration);

    const confirmed = window.confirm(
      `Are you sure you want to cancel ${attendeeName}'s registration?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(registration._id);
      setRegistrationError("");
      setSuccessMessage("");

      await cancelRegistration(registration._id);

      setSuccessMessage(
        `${attendeeName}'s registration was cancelled.`
      );

      setSelectedAttendee(null);

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setRegistrationError(
        error.response?.data?.message ||
          "Unable to cancel registration."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Export current filtered registrations
  const handleExport = async () => {
    try {
      setExporting(true);
      setRegistrationError("");

      const blob = await exportRegistrations(
        selectedEventId,
        appliedFilters
      );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `event-${selectedEventId}-registrations.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      setSuccessMessage("Registration CSV exported successfully.");
    } catch (error) {
      setRegistrationError(
        error.response?.data?.message ||
          "Unable to export registrations."
      );
    } finally {
      setExporting(false);
    }
  };

  const inputClass =
    "ef-input w-full";

  return (
    <DashboardLayout>
      <section className="mx-auto max-w-[1500px] space-y-8">

        {/* Page Introduction */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface-raised)] p-6 shadow-[var(--ef-shadow-sm)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-primary-light/70 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-secondary/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-primary shadow-[var(--ef-shadow-sm)]">
                <Users size={13} />
                Attendee Management
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)] sm:text-3xl">
                Manage Registrations
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ef-text-secondary)]">
                View attendee information, manage check-ins, monitor
                registration status and export your event records.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={!selectedEventId || exporting || loadingRegistrations}
              className="ef-btn ef-btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Download size={18} />
              )}

              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>

        {/* Error and Success Messages */}
        {pageError && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4">
            <AlertCircle size={19} className="mt-0.5 text-[var(--ef-danger)]" />
            <p className="text-sm text-[var(--ef-danger)]">{pageError}</p>
          </div>
        )}

        {registrationError && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4">
            <AlertCircle size={19} className="mt-0.5 text-[var(--ef-danger)]" />
            <p className="text-sm text-[var(--ef-danger)]">
              {registrationError}
            </p>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--ef-success)]/20 bg-[var(--ef-success-bg)] p-4">
            <div className="flex items-center gap-2 text-sm text-[var(--ef-success)]">
              <CheckCircle2 size={18} />
              {successMessage}
            </div>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Event Selection */}
        <section>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
              Select Your Event
            </h3>

            <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
              Choose the event whose attendees you want to manage.
            </p>
          </div>

          <div className="ef-card rounded-2xl p-5 sm:p-6">
            {loadingEvents ? (
              <div className="flex items-center gap-3">
                <LoaderCircle size={19} className="animate-spin text-primary" />
                <span className="text-sm text-[var(--ef-text-muted)]">
                  Loading events...
                </span>
              </div>
            ) : events.length === 0 ? (
              <p className="text-sm text-[var(--ef-text-muted)]">
                No events available. Create an event first.
              </p>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <CalendarDays size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="registrationEvent"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                  >
                    Choose an event
                  </label>

                  <select
                    id="registrationEvent"
                    value={selectedEventId}
                    onChange={handleEventChange}
                    className={inputClass}
                  >
                    {events.map((event) => (
                      <option key={event._id} value={event._id}>
                        {event.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {selectedEvent && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--ef-border)] pt-4">
                <span className="text-xs text-[var(--ef-text-muted)]">
                  Currently managing:
                </span>

                <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                  {selectedEvent.name}
                </span>
              </div>
            )}
          </div>
        </section>

        {selectedEventId && (
          <>
            {/* Registration Statistics */}
            <section>
              <div className="mb-5">
                <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                  Registration Overview
                </h3>

                <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                  Summary of the currently displayed registrations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                  title="Total Registrations"
                  value={registrations.length}
                  description="Matching current filters"
                  icon={Users}
                  iconBackground="bg-primary-light"
                  iconColor="text-primary"
                />

                <SummaryCard
                  title="Confirmed"
                  value={confirmedCount}
                  description="Confirmed registrations"
                  icon={CheckCircle2}
                  iconBackground="bg-[var(--ef-success-bg)]"
                  iconColor="text-[var(--ef-success)]"
                />

                <SummaryCard
                  title="Checked In"
                  value={checkedInCount}
                  description="Attendees checked in"
                  icon={UserCheck}
                  iconBackground="bg-[var(--ef-info-bg)]"
                  iconColor="text-[var(--ef-info)]"
                />

                <SummaryCard
                  title="Cancelled"
                  value={cancelledCount}
                  description="Cancelled registrations"
                  icon={XCircle}
                  iconBackground="bg-[var(--ef-danger-bg)]"
                  iconColor="text-[var(--ef-danger)]"
                />
              </div>
            </section>

            {/* Search and Filters */}
            <section>
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <Filter size={17} className="text-primary" />

                  <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                    Search and Filters
                  </h3>
                </div>

                <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                  Find attendees using registration details and filters.
                </p>
              </div>

              <form
                onSubmit={handleApplyFilters}
                className="ef-card space-y-5 rounded-2xl p-5 sm:p-6"
              >
                <div>
                  <label
                    htmlFor="registrationSearch"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                  >
                    Search attendee
                  </label>

                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="registrationSearch"
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChange}
                      placeholder="Search by name, email or phone..."
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div>
                    <label
                      htmlFor="ticketFilter"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                    >
                      Ticket Category
                    </label>

                    <select
                      id="ticketFilter"
                      name="ticketCategoryId"
                      value={filters.ticketCategoryId}
                      onChange={handleFilterChange}
                      className={inputClass}
                      disabled={loadingCategories}
                    >
                      <option value="">All Categories</option>

                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="statusFilter"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                    >
                      Registration Status
                    </label>

                    <select
                      id="statusFilter"
                      name="status"
                      value={filters.status}
                      onChange={handleFilterChange}
                      className={inputClass}
                    >
                      <option value="">All Statuses</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkInFilter"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                    >
                      Check-in Status
                    </label>

                    <select
                      id="checkInFilter"
                      name="checkedIn"
                      value={filters.checkedIn}
                      onChange={handleFilterChange}
                      className={inputClass}
                    >
                      <option value="">All Attendees</option>
                      <option value="true">Checked In</option>
                      <option value="false">Not Checked In</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="fromDate"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                    >
                      Registered From
                    </label>

                    <input
                      id="fromDate"
                      type="date"
                      name="from"
                      value={filters.from}
                      onChange={handleFilterChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="toDate"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                    >
                      Registered To
                    </label>

                    <input
                      id="toDate"
                      type="date"
                      name="to"
                      value={filters.to}
                      onChange={handleFilterChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[var(--ef-border)] pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] px-4 text-sm font-semibold text-[var(--ef-text-secondary)] transition hover:bg-[var(--ef-surface-muted)]"
                  >
                    <X size={15} />
                    Reset
                  </button>

                  <button
                    type="submit"
                    disabled={loadingRegistrations}
                    className="ef-btn ef-btn-primary inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
                  >
                    <Search size={16} />
                    Apply Filters
                  </button>
                </div>
              </form>
            </section>

            {/* Attendee List */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                    Attendee Registrations
                  </h3>

                  <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                    View and manage registered attendees.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={loadingRegistrations}
                  className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3 text-xs font-semibold text-[var(--ef-text-secondary)] shadow-[var(--ef-shadow-sm)] transition hover:bg-[var(--ef-surface-muted)] disabled:opacity-50 sm:self-auto"
                >
                  <RefreshCw
                    size={14}
                    className={loadingRegistrations ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {loadingRegistrations ? (
                <div className="ef-card flex flex-col items-center justify-center gap-3 rounded-2xl py-14">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-primary"
                  />

                  <p className="text-sm text-[var(--ef-text-muted)]">
                    Loading attendee registrations...
                  </p>
                </div>
              ) : registrations.length === 0 ? (
                <div className="ef-card rounded-2xl px-5 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
                    <Users size={26} />
                  </div>

                  <h4 className="mt-4 text-base font-bold text-[var(--ef-text-primary)]">
                    No registrations found
                  </h4>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ef-text-muted)]">
                    There are no registrations matching your selected
                    event and filters.
                  </p>
                </div>
              ) : (
                <div className="ef-card overflow-hidden rounded-2xl">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left">
                      <thead className="border-b border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/70">
                        <tr>
                          {[
                            "Attendee",
                            "Ticket",
                            "Registration Date",
                            "Status",
                            "Check-in",
                            "Actions",
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[var(--ef-border)]">
                        {registrations.map((registration) => {
                          const name = getAttendeeName(registration);
                          const email = getAttendeeEmail(registration);
                          const phone = getAttendeePhone(registration);
                          const busy =
                            actionLoading === registration._id;

                          return (
                            <tr
                              key={registration._id}
                              className="transition hover:bg-[var(--ef-surface-muted)]/50"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-sm font-bold text-primary">
                                    {name
                                      .split(/\s+/)
                                      .slice(0, 2)
                                      .map((word) => word[0])
                                      .join("")
                                      .toUpperCase()}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
                                      {name}
                                    </p>

                                    {email && (
                                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ef-text-muted)]">
                                        <Mail size={12} />
                                        {email}
                                      </p>
                                    )}

                                    {phone && (
                                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ef-text-muted)]">
                                        <Phone size={12} />
                                        {phone}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
                                  {registration.ticketCategory?.name ||
                                    "Not available"}
                                </p>

                                <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                                  ₹
                                  {Number(
                                    registration.ticketCategory?.price || 0
                                  ).toLocaleString("en-IN")}
                                </p>
                              </td>

                              <td className="px-5 py-4">
                                <p className="text-sm text-[var(--ef-text-secondary)]">
                                  {formatDate(registration.createdAt)}
                                </p>
                              </td>

                              <td className="px-5 py-4">
                                <StatusBadge status={registration.status} />
                              </td>

                              <td className="px-5 py-4">
                                <CheckInBadge
                                  checkedIn={registration.checkedIn}
                                />
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    title="View attendee details"
                                    aria-label="View attendee details"
                                    onClick={() =>
                                      setSelectedAttendee(registration)
                                    }
                                    className="rounded-lg border border-[var(--ef-border)] bg-[var(--ef-surface)] p-2 text-[var(--ef-text-secondary)] transition hover:bg-[var(--ef-surface-muted)]"
                                  >
                                    <Eye size={16} />
                                  </button>

                                  {registration.status === "confirmed" &&
                                    !registration.checkedIn && (
                                      <button
                                        type="button"
                                        title="Check in attendee"
                                        aria-label="Check in attendee"
                                        disabled={busy}
                                        onClick={() =>
                                          handleCheckIn(registration)
                                        }
                                        className="rounded-lg border border-[var(--ef-success)]/20 bg-[var(--ef-success-bg)] p-2 text-[var(--ef-success)] transition hover:opacity-80 disabled:opacity-50"
                                      >
                                        {busy ? (
                                          <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                          />
                                        ) : (
                                          <UserCheck size={16} />
                                        )}
                                      </button>
                                    )}

                                  {registration.status === "confirmed" && (
                                    <button
                                      type="button"
                                      title="Cancel registration"
                                      aria-label="Cancel registration"
                                      disabled={busy}
                                      onClick={() =>
                                        handleCancelRegistration(registration)
                                      }
                                      className="rounded-lg border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-2 text-[var(--ef-danger)] transition hover:opacity-80 disabled:opacity-50"
                                    >
                                      <UserX size={16} />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="border-t border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/40 px-5 py-3">
                    <p className="text-xs text-[var(--ef-text-muted)]">
                      Showing {registrations.length} matching registrations
                    </p>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {/* Attendee Details */}
        {selectedAttendee && (
          <AttendeeDetailsModal
            registration={selectedAttendee}
            onClose={() => setSelectedAttendee(null)}
          />
        )}
      </section>
    </DashboardLayout>
  );
}

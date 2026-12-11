
import { useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  RefreshCw,
  Plus,
  SlidersHorizontal,
  MapPin,
  Clock3,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import CreateEventForm from "../../components/forms/CreateEventForm";
import { useAuth } from "../../context/useAuth";

function StatusBadge({ status }) {
  const statusStyles = {
    draft: "ef-badge-warning",
    published: "ef-badge-success",
    cancelled: "ef-badge-danger",
    open: "ef-badge-success",
    closed: "ef-badge",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        statusStyles[status] || "ef-badge"
      }`}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          status === "published" || status === "open"
            ? "bg-[var(--ef-success)]"
            : status === "cancelled"
              ? "bg-[var(--ef-danger)]"
              : status === "draft"
                ? "bg-[var(--ef-warning)]"
                : "bg-[var(--ef-text-muted)]"
        }`}
      />
      {status || "Unknown"}
    </span>
  );
}

function formatEventDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Events() {
  const { organization } = useAuth();

  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [registrationStatus, setRegistrationStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        if (status) {
          params.status = status;
        }

        if (registrationStatus) {
          params.registrationStatus = registrationStatus;
        }

        const response = await api.get("/events", {
          params,
          signal: controller.signal,
        });

        setEvents(response.data.data.events || []);
        setTotal(response.data.data.total || 0);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(
            err.response?.data?.message ||
              "Unable to load events. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => controller.abort();
  }, [search, status, registrationStatus, refreshKey]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setRegistrationStatus("");
  };

  const handleEventCreated = () => {
    setShowCreateForm(false);
    setRefreshKey((previous) => previous + 1);
  };

  const hasFilters = Boolean(search || status || registrationStatus);

  return (
    <DashboardLayout>
      <section className="mx-auto max-w-[1500px] space-y-7">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ef-text-muted)]">
              <CalendarDays size={14} />
              Event Management
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)] sm:text-3xl">
              Your Events
            </h2>

            <p className="mt-2 text-sm text-[var(--ef-text-secondary)]">
              Create, organize and manage all your events in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-11 items-center gap-2 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] px-4 text-sm font-semibold text-[var(--ef-text-primary)] shadow-[var(--ef-shadow-sm)]">
              <CalendarDays size={17} className="text-primary" />
              <span>{total} {total === 1 ? "Event" : "Events"}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="ef-btn ef-btn-primary flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
            >
              <Plus size={18} />
              Create Event
            </button>
          </div>
        </div>

        {/* Search and filters */}
        <div className="ef-card rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal
              size={16}
              className="text-primary"
            />
            <h3 className="text-sm font-semibold text-[var(--ef-text-primary)]">
              Find your events
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by event name..."
                className="ef-input h-12 w-full rounded-xl pl-11 pr-4 text-sm"
              />
            </div>

            {/* Event status */}
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="ef-input h-12 w-full cursor-pointer rounded-xl px-4 text-sm"
              aria-label="Filter by event status"
            >
              <option value="">All event statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Registration status */}
            <select
              value={registrationStatus}
              onChange={(event) => setRegistrationStatus(event.target.value)}
              className="ef-input h-12 w-full cursor-pointer rounded-xl px-4 text-sm"
              aria-label="Filter by registration status"
            >
              <option value="">All registration statuses</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {hasFilters && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:opacity-75"
              >
                <X size={14} />
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Events table */}
        <div className="ef-card overflow-hidden rounded-2xl">
          {/* Table heading */}
          <div className="flex flex-col justify-between gap-3 border-b border-[var(--ef-border)] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h3 className="text-base font-bold text-[var(--ef-text-primary)]">
                All Events
              </h3>

              <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                Events created by your organization
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] px-4 text-sm font-medium text-[var(--ef-text-secondary)] shadow-[var(--ef-shadow-sm)] transition hover:bg-[var(--ef-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Error state */}
          {error && (
            <div className="m-5 flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4 text-sm text-[var(--ef-danger)]">
              <span className="font-semibold">Error:</span>
              <span>{error}</span>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[var(--ef-surface-muted)]/70 text-[10px] uppercase tracking-[0.12em] text-[var(--ef-text-muted)]">
                <tr>
                  <th className="px-6 py-4 font-bold">Event</th>
                  <th className="px-6 py-4 font-bold">Date & Time</th>
                  <th className="px-6 py-4 font-bold">Category</th>
                  <th className="px-6 py-4 font-bold">Event Status</th>
                  <th className="px-6 py-4 font-bold">Registration</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--ef-border)]">

                {/* Loading */}
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center">
                      <RefreshCw
                        size={25}
                        className="mx-auto mb-3 animate-spin text-primary"
                      />
                      <p className="text-sm font-medium text-[var(--ef-text-secondary)]">
                        Loading your events...
                      </p>
                    </td>
                  </tr>

                ) : events.length === 0 ? (
                  /* Empty state */
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                        <CalendarDays size={26} />
                      </div>

                      <p className="font-semibold text-[var(--ef-text-primary)]">
                        No events found
                      </p>

                      <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                        {hasFilters
                          ? "Try adjusting your search or filters."
                          : "Create your first event to get started."}
                      </p>

                      {!hasFilters && (
                        <button
                          type="button"
                          onClick={() => setShowCreateForm(true)}
                          className="ef-btn ef-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                        >
                          <Plus size={16} />
                          Create your first event
                        </button>
                      )}
                    </td>
                  </tr>

                ) : (
                  events.map((event) => (
                    <tr
                      key={event._id}
                      className="group transition-colors duration-200 hover:bg-[var(--ef-surface-muted)]/60"
                    >
                      {/* Event */}
                      <td className="px-6 py-5">
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${event._id}`)}
                          className="group/title inline-flex items-center gap-1.5 text-left font-semibold text-[var(--ef-text-primary)] transition hover:text-primary"
                        >
                          <span>{event.name}</span>
                          <ArrowUpRight
                            size={14}
                            className="opacity-0 transition group-hover/title:opacity-100"
                          />
                        </button>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--ef-text-muted)]">
                          <MapPin size={13} />
                          {event.venue || event.mode || "Venue not specified"}
                        </p>
                      </td>

                      {/* Date and time */}
                      <td className="px-6 py-5">
                        <p className="font-medium text-[var(--ef-text-primary)]">
                          {formatEventDate(event.eventDate)}
                        </p>

                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--ef-text-muted)]">
                          <Clock3 size={13} />
                          {event.startTime} - {event.endTime}
                        </p>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-5">
                        <span className="inline-flex rounded-lg bg-[var(--ef-surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--ef-text-secondary)]">
                          {event.category || "Uncategorized"}
                        </span>
                      </td>

                      {/* Event status */}
                      <td className="px-6 py-5">
                        <StatusBadge status={event.status} />
                      </td>

                      {/* Registration */}
                      <td className="px-6 py-5">
                        <StatusBadge status={event.registrationStatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          {!loading && !error && events.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-[var(--ef-text-muted)]">
                Showing{" "}
                <span className="font-semibold text-[var(--ef-text-primary)]">
                  {events.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[var(--ef-text-primary)]">
                  {total}
                </span>{" "}
                events
              </p>

              <p className="text-xs text-[var(--ef-text-muted)]">
                Managed by {organization?.organizationName || "your organization"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Create Event Modal */}
      {showCreateForm && (
        <CreateEventForm
          organization={organization}
          onClose={() => setShowCreateForm(false)}
          onCreated={handleEventCreated}
        />
      )}
    </DashboardLayout>
  );
}

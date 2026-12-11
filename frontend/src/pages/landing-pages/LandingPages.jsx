
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  PanelsTopLeft,
  CalendarDays,
  ArrowRight,
  AlertCircle,
  Plus,
  Sparkles,
  Pencil,
  
} from "lucide-react";

import api from "../../services/api";
import {
  getLandingPageByEventId,
} from "../../services/landingPage.service";
import DashboardLayout from "../../components/layout/DashboardLayout";

// Fetch events and check whether each event has a landing page.
// A 404 means no landing page exists. Other errors are kept separate.
async function fetchEventsWithLandingPages(signal) {
  const response = await api.get("/events", { signal });

  const eventData = response.data.data?.events;
  const events = Array.isArray(eventData) ? eventData : [];

  const eventsWithLandingPages = await Promise.all(
    events.map(async (event) => {
      try {
        const response = await getLandingPageByEventId(event._id);

        return {
          ...event,
          landingPage: response.data || null,
          landingPageLookup: "found",
        };
      } catch (error) {
        if (signal?.aborted) {
          throw error;
        }

        if (error.response?.status === 404) {
          return {
            ...event,
            landingPage: null,
            landingPageLookup: "missing",
          };
        }

        return {
          ...event,
          landingPage: null,
          landingPageLookup: "error",
        };
      }
    })
  );

  return eventsWithLandingPages;
}

// Format event date
function formatEventDate(date) {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Event status badge
function StatusBadge({ status }) {
  const statusStyles = {
    draft: "ef-badge-warning",
    published: "ef-badge-success",
    cancelled: "ef-badge-danger",
  };

  return (
    <span className={statusStyles[status] || "ef-badge"}>
      {status || "Unknown"}
    </span>
  );
}

// Landing page status badge
function LandingPageBadge({ event }) {
  if (event.landingPageLookup === "error") {
    return (
      <span className="ef-badge-danger">
        Check failed
      </span>
    );
  }

  if (event.landingPageLookup === "missing") {
    return (
      <span className="ef-badge">
        Not created
      </span>
    );
  }

  if (event.landingPage?.status === "published") {
    return (
      <span className="ef-badge-success">
        Page published
      </span>
    );
  }

  return (
    <span className="ef-badge-warning">
      Page draft
    </span>
  );
}

// Event card
function EventCard({ event, onBuild }) {
  const hasLandingPage = Boolean(event.landingPage);

  const lookupFailed = event.landingPageLookup === "error";

  return (
    <article className="ef-card group flex flex-col rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--ef-shadow-md)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-primary">
          <PanelsTopLeft size={23} strokeWidth={1.8} />
        </div>

        <StatusBadge status={event.status} />
      </div>

      <div className="mt-5 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ef-text-muted)]">
          {event.category || "Event"}
        </p>

        <h3 className="mt-2 text-lg font-bold leading-snug text-[var(--ef-text-primary)]">
          {event.name}
        </h3>

        <div className="mt-4 flex items-center gap-2 text-sm text-[var(--ef-text-secondary)]">
          <CalendarDays
            size={16}
            className="shrink-0 text-[var(--ef-text-muted)]"
          />
          <span>{formatEventDate(event.eventDate)}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <LandingPageBadge event={event} />
        </div>

        <p className="mt-4 text-sm leading-6 text-[var(--ef-text-secondary)]">
          {lookupFailed
            ? "We couldn't check the landing page. Refresh to try again."
            : hasLandingPage
              ? "Customize your existing landing page, manage its content and publication status."
              : "Create a professional landing page to showcase this event to attendees."}
        </p>
      </div>

      <div className="mt-6 border-t border-[var(--ef-border)] pt-4">
        <button
          type="button"
          onClick={() => onBuild(event._id)}
          disabled={lookupFailed}
          className="ef-btn ef-btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
        >
          {hasLandingPage ? (
            <Pencil size={16} />
          ) : (
            <Plus size={16} />
          )}

          {lookupFailed
            ? "Refresh to Retry"
            : hasLandingPage
              ? "Edit Landing Page"
              : "Create Landing Page"}

          <ArrowRight size={16} className="ml-auto" />
        </button>
      </div>
    </article>
  );
}

export default function LandingPages() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Initial event and landing page retrieval
  useEffect(() => {
    const controller = new AbortController();

    const loadEvents = async () => {
      try {
        const eventData = await fetchEventsWithLandingPages(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setEvents(eventData);
        }
      } catch (err) {
        if (
          err.code !== "ERR_CANCELED" &&
          !controller.signal.aborted
        ) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve your events."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => controller.abort();
  }, []);

  // Manual refresh
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const eventData = await fetchEventsWithLandingPages();

      setEvents(eventData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve your events."
      );
    } finally {
      setLoading(false);
    }
  };

  // Search events
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return events;

    return events.filter((event) =>
      [event.name, event.category, event.status]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [events, search]);

  // Navigate to landing page editor
  const handleBuildLandingPage = (eventId) => {
    navigate(`/landing-pages/${eventId}`);
  };

  return (
    <DashboardLayout>
      <section className="mx-auto max-w-7xl space-y-7">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles size={17} />

              <span className="text-xs font-bold uppercase tracking-[0.14em]">
                Event Experience
              </span>
            </div>

            <h1 className="ef-page-title mt-2">
              Landing Pages
            </h1>

            <p className="ef-page-description mt-2">
              Create beautiful event pages and showcase your events to the
              world.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchEvents}
            disabled={loading}
            className="ef-btn ef-btn-outline justify-center"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Intro banner */}
        <div className="relative overflow-hidden rounded-2xl bg-[var(--ef-sidebar)] p-6 shadow-[var(--ef-shadow-md)] sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--ef-primary)] text-[var(--ef-primary-foreground)]">
              <PanelsTopLeft size={22} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[var(--ef-text-inverse)] sm:text-2xl">
              Give every event its own identity.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ef-text-inverse)] opacity-75">
              Build customized event landing pages with engaging content,
              beautiful layouts and your organization's branding.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-[var(--ef-primary)] opacity-15" />

          <div className="pointer-events-none absolute -bottom-24 right-28 h-48 w-48 rounded-full border-[25px] border-[var(--ef-primary)] opacity-10" />
        </div>

        {/* Events section */}
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[var(--ef-text-primary)]">
                Choose an Event
              </h2>

              <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                Select an event to create or manage its landing page.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-xs font-semibold text-[var(--ef-text-muted)]">
                {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "event" : "events"} found
              </span>
            )}
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events by name or category..."
              className="ef-input h-12 w-full rounded-xl pl-11 pr-4 text-sm"
            />
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface)]">
              <RefreshCw
                size={24}
                className="animate-spin text-primary"
              />

              <p className="text-sm text-[var(--ef-text-secondary)]">
                Loading events and landing pages...
              </p>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="ef-card rounded-2xl p-8 text-center">
              <AlertCircle
                size={28}
                className="mx-auto text-[var(--ef-danger)]"
              />

              <h3 className="mt-4 font-bold text-[var(--ef-text-primary)]">
                Unable to load events
              </h3>

              <p className="mt-2 text-sm text-[var(--ef-text-secondary)]">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchEvents}
                className="ef-btn ef-btn-primary mt-5"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* No events state */}
          {!loading && !error && events.length === 0 && (
            <div className="ef-card rounded-2xl px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ef-surface-muted)] text-[var(--ef-text-muted)]">
                <CalendarDays size={25} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[var(--ef-text-primary)]">
                No events available
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--ef-text-secondary)]">
                Create an event first. Once it is available, you can build
                its landing page here.
              </p>

              <button
                type="button"
                onClick={() => navigate("/events")}
                className="ef-btn ef-btn-primary mt-5"
              >
                Go to Events
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* No search results */}
          {!loading &&
            !error &&
            events.length > 0 &&
            filteredEvents.length === 0 && (
              <div className="ef-card rounded-2xl px-6 py-12 text-center">
                <Search
                  size={25}
                  className="mx-auto text-[var(--ef-text-muted)]"
                />

                <h3 className="mt-4 font-bold text-[var(--ef-text-primary)]">
                  No matching events
                </h3>

                <p className="mt-2 text-sm text-[var(--ef-text-secondary)]">
                  Try searching with another event name or category.
                </p>

                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 text-sm font-semibold text-primary hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}

          {/* Event cards */}
          {!loading && !error && filteredEvents.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onBuild={handleBuildLandingPage}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}


import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  CalendarX,
  ArrowUpRight,
  Plus,
  Ticket,
  Users,
  Building2,
  Mail,
  Phone,
  FileText,
  Sparkles,
  RefreshCw,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const initialStats = {
  totalEvents: 0,
  totalActiveEvents: 0,
  upcomingEvents: 0,
  pastEvents: 0,
};

const statCards = [
  {
    title: "Total Events",
    key: "totalEvents",
    description: "All events created",
    icon: CalendarDays,
    iconBackground: "bg-primary-light",
    iconColor: "text-primary",
  },
  {
    title: "Active Events",
    key: "totalActiveEvents",
    description: "Currently active events",
    icon: CalendarCheck,
    iconBackground: "bg-[var(--ef-success-bg)]",
    iconColor: "text-[var(--ef-success)]",
  },
  {
    title: "Upcoming Events",
    key: "upcomingEvents",
    description: "Scheduled for the future",
    icon: Clock,
    iconBackground: "bg-[var(--ef-info-bg)]",
    iconColor: "text-[var(--ef-info)]",
  },
  {
    title: "Past Events",
    key: "pastEvents",
    description: "Events already completed",
    icon: CalendarX,
    iconBackground: "bg-[var(--ef-warning-bg)]",
    iconColor: "text-[var(--ef-warning)]",
  },
];

function StatCard({ title, value, description, icon: Icon, iconBackground, iconColor, loading }) {
  return (
    <div className="ef-card group rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--ef-shadow-md)] sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ef-text-muted)]">
            {title}
          </p>

          <p className="mt-4 text-3xl font-bold tracking-tight text-[var(--ef-text-primary)] tabular-nums">
            {loading ? (
              <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-[var(--ef-surface-muted)]" />
            ) : (
              value
            )}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBackground} ${iconColor} transition-transform duration-200 group-hover:scale-105`}>
          <Icon size={22} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[var(--ef-text-muted)]">
        {description}
      </p>
    </div>
  );
}

function QuickAction({ to, icon: Icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--ef-shadow-sm)]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary transition group-hover:scale-105">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
          {title}
        </p>
        <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
          {description}
        </p>
      </div>

      <ArrowUpRight
        size={17}
        className="shrink-0 text-[var(--ef-text-muted)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
      />
    </Link>
  );
}

export default function Dashboard() {
  const { organization } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard/stats");

        if (isMounted) {
          setStats(response.data.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const organizationName =
    organization?.organizationName ||
    organization?.name ||
    "Organization";

  const organizationInitials = organizationName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <DashboardLayout>
      <section className="mx-auto max-w-[1500px] space-y-8">

        {/* Welcome section */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface-raised)] p-6 shadow-[var(--ef-shadow-sm)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-primary-light/70 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-secondary/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-primary shadow-[var(--ef-shadow-sm)]">
                <Sparkles size={13} />
                Organization workspace
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)] sm:text-3xl">
                Welcome back, {organizationName}
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ef-text-secondary)]">
                Your events, tickets, and registrations are all in one place.
                Here's an overview of what's happening in your workspace.
              </p>
            </div>

            <Link
              to="/events"
              className="ef-btn ef-btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
            >
              <Plus size={18} />
              Create an Event
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <Activity size={17} className="text-primary" />
                <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                  Workspace Overview
                </h3>
              </div>

              <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                A snapshot of your organization's event activity.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
              disabled={loading}
              className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3 text-xs font-semibold text-[var(--ef-text-secondary)] shadow-[var(--ef-shadow-sm)] transition hover:bg-[var(--ef-surface-muted)] disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Refresh statistics
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[var(--ef-danger)]">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRefreshKey((previous) => previous + 1)}
                className="self-start text-xs font-bold text-[var(--ef-danger)] underline sm:self-auto"
              >
                Try again
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => (
              <StatCard
                key={card.key}
                {...card}
                value={stats[card.key]}
                loading={loading}
              />
            ))}
          </div>
        </section>

        {/* Quick actions */}
        <section>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
              Quick Actions
            </h3>

            <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
              Jump directly to the tools you use most.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <QuickAction
              to="/events"
              icon={CalendarDays}
              title="Manage Events"
              description="View, edit and organize your events."
            />

            <QuickAction
              to="/tickets"
              icon={Ticket}
              title="Ticket Categories"
              description="Manage event ticket categories."
            />

            <QuickAction
              to="/registrations"
              icon={Users}
              title="Registrations"
              description="View and manage your attendees."
            />
          </div>
        </section>

        {/* Organization profile */}
        <section>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
              Organization Profile
            </h3>

            <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
              Your organization account information.
            </p>
          </div>

          <div className="ef-card overflow-hidden rounded-2xl">
            {/* Profile header */}
            <div className="flex flex-col gap-4 border-b border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/50 p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-lg font-bold text-primary shadow-[var(--ef-shadow-sm)]">
                {organizationInitials}
              </div>

              <div className="min-w-0">
                <h4 className="truncate text-base font-bold text-[var(--ef-text-primary)]">
                  {organizationName}
                </h4>

                <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                  EventFlow organization account
                </p>
              </div>

              <div className="sm:ml-auto">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--ef-success-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ef-success)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--ef-success)]" />
                  Organization
                </span>
              </div>
            </div>

            {/* Profile details */}
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Building2 size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]">
                    Organization Name
                  </p>

                  <p className="mt-1 break-words text-sm font-medium text-[var(--ef-text-primary)]">
                    {organizationName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Mail size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]">
                    Email Address
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-[var(--ef-text-primary)]">
                    {organization?.email || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Phone size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]">
                    Phone Number
                  </p>

                  <p className="mt-1 text-sm font-medium text-[var(--ef-text-primary)]">
                    {organization?.phone || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <FileText size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]">
                    Description
                  </p>

                  <p className="mt-1 break-words text-sm leading-relaxed text-[var(--ef-text-secondary)]">
                    {organization?.description || "No description provided."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </section>
    </DashboardLayout>
  );
}

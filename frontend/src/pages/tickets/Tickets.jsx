
import { useEffect, useState } from "react";
import {
  Ticket,
  Plus,
  CalendarDays,
  AlertCircle,
  LoaderCircle,
  X,
  RefreshCw,
  Layers3,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import api from "../../services/api";

import {
  getTicketCategories,
  createTicketCategory,
  updateTicketCategory,
} from "../../services/ticketCategory.service";

import TicketCategoryCard from "../../components/tickets/TicketCategoryCard";
import TicketCategoryForm from "../../components/tickets/TicketCategoryForm";

export default function Tickets() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [categories, setCategories] = useState([]);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [saving, setSaving] = useState(false);

  const [pageError, setPageError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch organization events
  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      try {
        setPageError("");

        const response = await api.get("/events");
        const eventList = response.data?.data?.events || [];

        if (!isMounted) return;

        setEvents(eventList);

        if (eventList.length > 0) {
          setLoadingCategories(true);
          setSelectedEventId(String(eventList[0]._id));
        }
      } catch (error) {
        if (isMounted) {
          setPageError(
            error.response?.data?.message ||
              "Unable to load your events. Please try again."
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
  }, [refreshKey]);

  // Fetch categories for the selected event
  useEffect(() => {
    if (!selectedEventId) return;

    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const result = await getTicketCategories(selectedEventId);

        if (isMounted) {
          setCategories(Array.isArray(result) ? result : []);
          setCategoryError("");
        }
      } catch (error) {
        if (isMounted) {
          setCategories([]);
          setCategoryError(
            error.response?.data?.message ||
              "Unable to load ticket categories."
          );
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

  const selectedEvent = events.find(
    (event) => String(event._id) === selectedEventId
  );

  const totalCapacity = categories.reduce(
    (total, category) => total + Number(category.capacity || 0),
    0
  );

  const totalSold = categories.reduce(
    (total, category) => total + Number(category.soldCount || 0),
    0
  );

  const activeCategories = categories.filter(
    (category) => category.status === "active"
  ).length;

  // Event selection
  const handleEventChange = (e) => {
    const eventId = e.target.value;

    setSelectedEventId(eventId);
    setCategories([]);
    setCategoryError("");
    setLoadingCategories(Boolean(eventId));
  };

  // Open create form
  const handleCreate = () => {
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEdit = (category) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  // Close modal
  const handleCancel = () => {
    if (saving) return;

    setIsFormOpen(false);
    setEditingCategory(null);
  };

  // Create or update category
  const handleSubmit = async (payload) => {
    try {
      setSaving(true);
      setCategoryError("");

      if (editingCategory) {
        await updateTicketCategory(editingCategory._id, payload);
      } else {
        await createTicketCategory(payload);
      }

      const updatedCategories = await getTicketCategories(
        selectedEventId
      );

      setCategories(
        Array.isArray(updatedCategories) ? updatedCategories : []
      );

      setIsFormOpen(false);
      setEditingCategory(null);
    } catch (error) {
      setCategoryError(
        error.response?.data?.message ||
          "Unable to save ticket category. Please try again."
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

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
                <Ticket size={13} />
                Event Management
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)] sm:text-3xl">
                Manage Your Tickets
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ef-text-secondary)]">
                Create ticket categories, configure pricing, set
                capacity and control ticket availability for your events.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              disabled={!selectedEventId || loadingEvents}
              className="ef-btn ef-btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Create Category
            </button>
          </div>
        </div>

        {/* Page Error */}
        {pageError && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-[var(--ef-danger)]"
            />
            <p className="text-sm text-[var(--ef-danger)]">
              {pageError}
            </p>
          </div>
        )}

        {/* Event Selection */}
        <section>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
              Select Your Event
            </h3>

            <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
              Choose the event whose ticket categories you want to manage.
            </p>
          </div>

          <div className="ef-card rounded-2xl p-5 sm:p-6">
            {loadingEvents ? (
              <div className="flex items-center gap-3 py-2">
                <LoaderCircle
                  size={19}
                  className="animate-spin text-primary"
                />
                <span className="text-sm text-[var(--ef-text-muted)]">
                  Loading your events...
                </span>
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <CalendarDays size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
                    No events available
                  </p>
                  <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                    Create an event before configuring its ticket categories.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <CalendarDays size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="eventSelector"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--ef-text-muted)]"
                  >
                    Choose an event
                  </label>

                  <select
                    id="eventSelector"
                    value={selectedEventId}
                    onChange={handleEventChange}
                    className="ef-input w-full"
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

        {/* Ticket Overview */}
        {selectedEventId && (
          <>
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers3 size={17} className="text-primary" />

                    <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                      Ticket Overview
                    </h3>
                  </div>

                  <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                    A summary of your event's ticket availability.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLoadingCategories(true);
                    setCategoryError("");
                    setRefreshKey((previous) => previous + 1);
                  }}
                  disabled={loadingCategories}
                  className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3 text-xs font-semibold text-[var(--ef-text-secondary)] shadow-[var(--ef-shadow-sm)] transition hover:bg-[var(--ef-surface-muted)] disabled:opacity-50 sm:self-auto"
                >
                  <RefreshCw
                    size={14}
                    className={loadingCategories ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <OverviewCard
                  title="Ticket Categories"
                  value={categories.length}
                  icon={Ticket}
                  iconBackground="bg-primary-light"
                  iconColor="text-primary"
                />

                <OverviewCard
                  title="Total Capacity"
                  value={totalCapacity}
                  icon={Layers3}
                  iconBackground="bg-[var(--ef-info-bg)]"
                  iconColor="text-[var(--ef-info)]"
                />

                <OverviewCard
                  title="Tickets Sold"
                  value={totalSold}
                  icon={CalendarDays}
                  iconBackground="bg-[var(--ef-success-bg)]"
                  iconColor="text-[var(--ef-success)]"
                  description={`${activeCategories} active categories`}
                />
              </div>
            </section>

            {/* Categories */}
            <section>
              <div className="mb-5">
                <h3 className="text-lg font-bold text-[var(--ef-text-primary)]">
                  Available Categories
                </h3>

                <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                  Manage the ticket types available for this event.
                </p>
              </div>

              {categoryError && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[var(--ef-danger)]"
                  />
                  <p className="text-sm text-[var(--ef-danger)]">
                    {categoryError}
                  </p>
                </div>
              )}

              {loadingCategories ? (
                <div className="ef-card flex flex-col items-center justify-center gap-3 rounded-2xl py-12">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-primary"
                  />
                  <p className="text-sm text-[var(--ef-text-muted)]">
                    Loading ticket categories...
                  </p>
                </div>
              ) : categories.length === 0 ? (
                <div className="ef-card rounded-2xl px-5 py-10 text-center sm:py-12">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
                    <Ticket size={26} />
                  </div>

                  <h4 className="mt-4 text-base font-bold text-[var(--ef-text-primary)]">
                    No ticket categories yet
                  </h4>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ef-text-muted)]">
                    Get started by creating your first ticket category.
                    Configure its price, capacity and sales period in one place.
                  </p>

                  <button
                    type="button"
                    onClick={handleCreate}
                    className="ef-btn ef-btn-primary mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
                  >
                    <Plus size={17} />
                    Create First Category
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {categories.map((category) => (
                    <TicketCategoryCard
                      key={category._id}
                      category={category}
                      onEdit={handleEdit}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Create / Edit Modal */}
        {isFormOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !saving) {
                handleCancel();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                editingCategory
                  ? "Edit ticket category"
                  : "Create ticket category"
              }
              className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface-raised)] shadow-[var(--ef-shadow-lg)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--ef-border)] px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
                    Ticket Management
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[var(--ef-text-primary)]">
                    {editingCategory
                      ? "Update Category"
                      : "New Ticket Category"}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  aria-label="Close form"
                  className="rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-2 text-[var(--ef-text-muted)] transition hover:bg-[var(--ef-surface-muted)] disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 sm:p-7">
                <TicketCategoryForm
                  key={editingCategory?._id || "new-ticket"}
                  eventId={selectedEventId}
                  category={editingCategory}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  loading={saving}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

// Reusable ticket overview card
function OverviewCard({
  title,
  value,
  icon: Icon,
  iconBackground,
  iconColor,
  description,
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
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBackground} ${iconColor} transition-transform duration-200 group-hover:scale-105`}
        >
          <Icon size={22} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[var(--ef-text-muted)]">
        {description || "For the selected event"}
      </p>
    </div>
  );
}

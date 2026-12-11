
import { useState } from "react";
import {
  X,
  Pencil,
  CalendarDays,
  Clock3,
  MapPin,
  Building2,
  FileText,
  UserRound,
  Mail,
  Phone,
  Monitor,
  AlertCircle,
  LoaderCircle,
  Save,
} from "lucide-react";
import api from "../../services/api";

const inputClass =
  "ef-input mt-2 w-full rounded-xl px-4 py-3 text-sm transition";

const labelClass =
  "text-[13px] font-semibold text-[var(--ef-text-primary)]";

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--ef-danger)]">
      <AlertCircle size={13} />
      {message}
    </p>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
        <Icon size={19} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-[var(--ef-text-primary)]">
          {title}
        </h3>
        <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function EditEventForm({ event, onClose, onUpdated }) {
  const [formData, setFormData] = useState({
    name: event.name || "",
    description: event.description || "",
    category: event.category || "",
    eventDate: event.eventDate
      ? event.eventDate.slice(0, 10)
      : "",
    startTime: event.startTime || "",
    endTime: event.endTime || "",
    mode: event.mode || "offline",
    venue: event.venue || "",
    organizerName: event.organizerName || "",
    organizerEmail: event.organizerEmail || "",
    organizerPhone: event.organizerPhone || "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  };

  const validateForm = () => {
    const errors = {};
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (formData.name.trim().length < 3) {
      errors.name = "Event name must contain at least 3 characters.";
    } else if (formData.name.trim().length > 150) {
      errors.name = "Event name cannot exceed 150 characters.";
    }

    if (!formData.description.trim()) {
      errors.description = "Description is required.";
    } else if (formData.description.length > 5000) {
      errors.description = "Description cannot exceed 5000 characters.";
    }

    if (!formData.category.trim()) {
      errors.category = "Category is required.";
    }

    if (!formData.eventDate) {
      errors.eventDate = "Event date is required.";
    }

    if (!timePattern.test(formData.startTime)) {
      errors.startTime = "Enter a valid start time.";
    }

    if (!timePattern.test(formData.endTime)) {
      errors.endTime = "Enter a valid end time.";
    }

    if (
      timePattern.test(formData.startTime) &&
      timePattern.test(formData.endTime) &&
      formData.endTime <= formData.startTime
    ) {
      errors.endTime = "End time must be after start time.";
    }

    if (!["online", "offline"].includes(formData.mode)) {
      errors.mode = "Select a valid event mode.";
    }

    if (!formData.organizerName.trim()) {
      errors.organizerName = "Organizer name is required.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.organizerEmail.trim()
      )
    ) {
      errors.organizerEmail = "Enter a valid email address.";
    }

    const phoneDigits = formData.organizerPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.organizerPhone = "Enter a valid phone number.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        eventDate: formData.eventDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        mode: formData.mode,
        venue:
          formData.mode === "offline"
            ? formData.venue.trim()
            : "",
        organizerName: formData.organizerName.trim(),
        organizerEmail: formData.organizerEmail.trim(),
        organizerPhone: formData.organizerPhone.trim(),
      };

      const response = await api.patch(
        `/events/${event._id}`,
        payload
      );

      onUpdated(response.data.data);
    } catch (err) {
      const responseData = err.response?.data;

      if (Array.isArray(responseData?.errors)) {
        const serverErrors = {};

        responseData.errors.forEach((item) => {
          if (item.path) {
            serverErrors[item.path] = item.msg;
          }
        });

        setFieldErrors((previous) => ({
          ...previous,
          ...serverErrors,
        }));
      }

      setError(
        responseData?.message ||
          "Unable to update event. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--ef-overlay)] p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface)] shadow-[var(--ef-shadow-lg)]">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ef-border)] bg-[var(--ef-surface-raised)] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
              <Pencil size={20} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--ef-text-primary)]">
                Edit Event
              </h2>
              <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                Update your event information and schedule.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close form"
            className="rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-2.5 text-[var(--ef-text-secondary)] shadow-[var(--ef-shadow-sm)] transition hover:bg-[var(--ef-surface-muted)] disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-y-auto"
        >
          <div className="space-y-8 p-5 sm:p-7">

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4 text-sm text-[var(--ef-danger)]">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Basic information */}
            <section>
              <SectionHeading
                icon={FileText}
                title="Basic Information"
                description="Update the main details of your event."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="edit-name">
                    Event Name *
                  </label>

                  <input
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="Enter event name"
                    className={inputClass}
                  />

                  <div className="mt-1 flex justify-between">
                    <FieldError message={fieldErrors.name} />
                    <span className="ml-auto text-[10px] text-[var(--ef-text-muted)]">
                      {formData.name.length}/150
                    </span>
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="edit-category">
                    Category *
                  </label>

                  <input
                    id="edit-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. Technology"
                    className={inputClass}
                  />

                  <FieldError message={fieldErrors.category} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="edit-mode">
                    Event Mode *
                  </label>

                  <select
                    id="edit-mode"
                    name="mode"
                    value={formData.mode}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                  </select>

                  <FieldError message={fieldErrors.mode} />
                </div>

                <div className="sm:col-span-2">
                  <label
                    className={labelClass}
                    htmlFor="edit-description"
                  >
                    Description *
                  </label>

                  <textarea
                    id="edit-description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={5000}
                    placeholder="Describe your event..."
                    className={`${inputClass} resize-y`}
                  />

                  <div className="mt-1 flex justify-between">
                    <FieldError message={fieldErrors.description} />
                    <span className="ml-auto text-[10px] text-[var(--ef-text-muted)]">
                      {formData.description.length}/5000
                    </span>
                  </div>
                </div>

                {formData.mode === "offline" && (
                  <div className="sm:col-span-2">
                    <label
                      className={labelClass}
                      htmlFor="edit-venue"
                    >
                      Event Venue
                    </label>

                    <div className="relative">
                      <MapPin
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                      />

                      <input
                        id="edit-venue"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        placeholder="Enter venue or location"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="border-t border-[var(--ef-border)]" />

            {/* Schedule */}
            <section>
              <SectionHeading
                icon={CalendarDays}
                title="Date & Schedule"
                description="Manage the event date and timings."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                <div>
                  <label className={labelClass} htmlFor="edit-date">
                    Event Date *
                  </label>

                  <input
                    id="edit-date"
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    className={inputClass}
                  />

                  <FieldError message={fieldErrors.eventDate} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="edit-start">
                    Start Time *
                  </label>

                  <div className="relative">
                    <Clock3
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="edit-start"
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.startTime} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="edit-end">
                    End Time *
                  </label>

                  <div className="relative">
                    <Clock3
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="edit-end"
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.endTime} />
                </div>
              </div>
            </section>

            <div className="border-t border-[var(--ef-border)]" />

            {/* Organizer */}
            <section>
              <SectionHeading
                icon={Building2}
                title="Organizer Information"
                description="Update the organizer's contact information."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label
                    className={labelClass}
                    htmlFor="edit-organizer-name"
                  >
                    Organizer Name *
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="edit-organizer-name"
                      name="organizerName"
                      value={formData.organizerName}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.organizerName} />
                </div>

                <div>
                  <label
                    className={labelClass}
                    htmlFor="edit-organizer-email"
                  >
                    Organizer Email *
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="edit-organizer-email"
                      type="email"
                      name="organizerEmail"
                      value={formData.organizerEmail}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.organizerEmail} />
                </div>

                <div className="sm:col-span-2">
                  <label
                    className={labelClass}
                    htmlFor="edit-organizer-phone"
                  >
                    Organizer Phone *
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="edit-organizer-phone"
                      type="tel"
                      name="organizerPhone"
                      value={formData.organizerPhone}
                      onChange={handleChange}
                      placeholder="Enter organizer phone"
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.organizerPhone} />
                </div>
              </div>
            </section>

            {/* Information note */}
            <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface-muted)] p-4">
              <Monitor
                size={17}
                className="mt-0.5 shrink-0 text-primary"
              />

              <div>
                <p className="text-xs font-semibold text-[var(--ef-text-primary)]">
                  Save your changes
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[var(--ef-text-secondary)]">
                  Your updated event information will be saved to your
                  organization workspace.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-[var(--ef-border)] bg-[var(--ef-surface-raised)] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="ef-btn ef-btn-outline rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="ef-btn ef-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

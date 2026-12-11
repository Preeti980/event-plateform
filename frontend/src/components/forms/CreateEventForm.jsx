
import { useState } from "react";
import {
  X,
  CalendarDays,
  Clock3,
  MapPin,
  Building2,
  FileText,
  UserRound,
  Mail,
  Phone,
  Monitor,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";

const initialFormData = {
  name: "",
  description: "",
  category: "",
  eventDate: "",
  startTime: "",
  endTime: "",
  mode: "offline",
  venue: "",
  organizerName: "",
  organizerEmail: "",
  organizerPhone: "",
};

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

export default function CreateEventForm({
  onClose,
  onCreated,
  organization,
}) {
  const [formData, setFormData] = useState({
    ...initialFormData,
    organizerName:
      organization?.organizationName || organization?.name || "",
    organizerEmail: organization?.email || "",
    organizerPhone: organization?.phone || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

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

    if (formData.name.trim().length < 3) {
      errors.name = "Event name must contain at least 3 characters.";
    } else if (formData.name.trim().length > 150) {
      errors.name = "Event name cannot exceed 150 characters.";
    }

    if (!formData.description.trim()) {
      errors.description = "Event description is required.";
    } else if (formData.description.length > 5000) {
      errors.description = "Description cannot exceed 5000 characters.";
    }

    if (!formData.category.trim()) {
      errors.category = "Event category is required.";
    }

    if (!formData.eventDate) {
      errors.eventDate = "Event date is required.";
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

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
      errors.organizerEmail = "Enter a valid organizer email.";
    }

    const phoneDigits = formData.organizerPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.organizerPhone = "Enter a valid organizer phone number.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        venue: formData.venue.trim(),
        organizerName: formData.organizerName.trim(),
        organizerEmail: formData.organizerEmail.trim(),
        organizerPhone: formData.organizerPhone.trim(),
      };

      const response = await api.post("/events", payload);

      onCreated(response.data.data);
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
          "Unable to create event. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--ef-overlay)] p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--ef-border)] bg-[var(--ef-surface)] shadow-[var(--ef-shadow-lg)]">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ef-border)] bg-[var(--ef-surface-raised)] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
              <Sparkles size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--ef-text-primary)]">
                Create New Event
              </h2>
              <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                Let's bring your next event to life.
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
          className="overflow-y-auto"
          noValidate
        >
          <div className="space-y-8 p-5 sm:p-7">

            {/* General error */}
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
                description="Start with the essential details of your event."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="name">
                    Event Name *
                  </label>

                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Annual Technology Summit"
                    maxLength={150}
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
                  <label className={labelClass} htmlFor="category">
                    Event Category *
                  </label>

                  <input
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. Technology"
                    className={inputClass}
                  />

                  <FieldError message={fieldErrors.category} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="mode">
                    Event Mode *
                  </label>

                  <select
                    id="mode"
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
                  <label className={labelClass} htmlFor="description">
                    Event Description *
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={5000}
                    placeholder="Tell attendees what your event is about..."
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
                      htmlFor="venue"
                    >
                      Event Venue
                    </label>

                    <div className="relative">
                      <MapPin
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                      />

                      <input
                        id="venue"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        placeholder="Enter event venue or location"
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
                description="Choose when your event will take place."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                <div>
                  <label className={labelClass} htmlFor="eventDate">
                    Event Date *
                  </label>

                  <input
                    id="eventDate"
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    className={inputClass}
                  />

                  <FieldError message={fieldErrors.eventDate} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="startTime">
                    Start Time *
                  </label>

                  <div className="relative">
                    <Clock3
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="startTime"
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
                  <label className={labelClass} htmlFor="endTime">
                    End Time *
                  </label>

                  <div className="relative">
                    <Clock3
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="endTime"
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

            {/* Organizer information */}
            <section>
              <SectionHeading
                icon={Building2}
                title="Organizer Information"
                description="Contact details that attendees can use to reach the organizer."
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className={labelClass} htmlFor="organizerName">
                    Organizer Name *
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="organizerName"
                      name="organizerName"
                      value={formData.organizerName}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.organizerName} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="organizerEmail">
                    Organizer Email *
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="organizerEmail"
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
                  <label className={labelClass} htmlFor="organizerPhone">
                    Organizer Phone *
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
                    />

                    <input
                      id="organizerPhone"
                      type="tel"
                      name="organizerPhone"
                      value={formData.organizerPhone}
                      onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <FieldError message={fieldErrors.organizerPhone} />
                </div>
              </div>
            </section>

            {/* Draft information */}
            <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface-muted)] p-4">
              <Monitor
                size={17}
                className="mt-0.5 shrink-0 text-primary"
              />
              <div>
                <p className="text-xs font-semibold text-[var(--ef-text-primary)]">
                  Event visibility
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ef-text-secondary)]">
                  Your newly created event will use the backend's default
                  draft status. You can manage its publishing settings later.
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[var(--ef-text-muted)]">
              * Required fields
            </p>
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
                  Creating Event...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Create Event
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

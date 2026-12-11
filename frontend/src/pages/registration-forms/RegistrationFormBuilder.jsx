
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";

import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FilePlus2,
  LoaderCircle,
  Plus,
  Save,
  Send,
  ShieldCheck,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import FormFieldEditor from "../../components/registration-form/FormFieldEditor";
import FormPreview from "../../components/registration-form/FormPreview";

import api from "../../services/api";

import {
  createRegistrationForm,
  getRegistrationForm,
  updateRegistrationForm,
  publishRegistrationForm,
} from "../../services/registrationForm.service";

const createEmptyField = (order) => ({
  label: "",
  name: "",
  type: "text",
  placeholder: "",
  required: false,
  options: [],
  order,
});

const RegistrationFormBuilder = () => {
  // Read eventId from the URL.
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get("eventId");

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [title, setTitle] = useState("Event Registration");
  const [fields, setFields] = useState([]);
  const [formStatus, setFormStatus] = useState("draft");
  const [formExists, setFormExists] = useState(false);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingForm, setLoadingForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedEvent = useMemo(
    () => events.find((event) => event._id === selectedEventId),
    [events, selectedEventId]
  );

  const isPublished = formStatus === "published";
  const isBusy = saving || publishing || loadingForm;

  // Load organizer events and select the event from the URL.
  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      try {
        setLoadingEvents(true);
        setError("");

        const response = await api.get("/events");
        const eventList = response.data?.data?.events || [];

        if (!active) return;

        setEvents(eventList);

        if (eventList.length > 0) {
          const matchingEvent = eventList.find(
            (event) => event._id === initialEventId
          );

          setSelectedEventId(
            matchingEvent?._id || eventList[0]._id
          );
        } else {
          setSelectedEventId("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your events."
          );
        }
      } finally {
        if (active) {
          setLoadingEvents(false);
        }
      }
    };

    fetchEvents();

    return () => {
      active = false;
    };
  }, [initialEventId]);

  // Load the selected event's existing registration form.
  useEffect(() => {
    if (!selectedEventId) return;

    let active = true;

    const fetchForm = async () => {
      try {
        setLoadingForm(true);
        setError("");
        setSuccess("");

        const form = await getRegistrationForm(selectedEventId);

        if (!active) return;

        setTitle(form.title || "Event Registration");
        setFields(form.fields || []);
        setFormStatus(form.status || "draft");
        setFormExists(true);
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 404) {
          setTitle("Event Registration");
          setFields([]);
          setFormStatus("draft");
          setFormExists(false);
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load the registration form."
          );
        }
      } finally {
        if (active) {
          setLoadingForm(false);
        }
      }
    };

    fetchForm();

    return () => {
      active = false;
    };
  }, [selectedEventId]);

  // Handle event selection.
  const handleEventChange = (eventId) => {
    if (isBusy) return;

    setSelectedEventId(eventId);
    setTitle("Event Registration");
    setFields([]);
    setFormStatus("draft");
    setFormExists(false);
    setError("");
    setSuccess("");
  };

  // Add a new registration field.
  const handleAddField = () => {
    if (isPublished || isBusy) return;

    setFields((previous) => [
      ...previous,
      createEmptyField(previous.length),
    ]);
  };

  // Update a registration field.
  const handleFieldChange = (index, updatedField) => {
    if (isPublished || isBusy) return;

    setFields((previous) =>
      previous.map((field, currentIndex) =>
        currentIndex === index
          ? { ...updatedField, order: index }
          : field
      )
    );
  };

  // Remove a registration field.
  const handleRemoveField = (index) => {
    if (isPublished || isBusy) return;

    setFields((previous) =>
      previous
        .filter((_, currentIndex) => currentIndex !== index)
        .map((field, order) => ({
          ...field,
          order,
        }))
    );
  };

  // Change field order.
  const handleMoveField = (index, direction) => {
    if (isPublished || isBusy) return;

    setFields((previous) => {
      const next = [...previous];
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= next.length) {
        return previous;
      }

      [next[index], next[targetIndex]] = [
        next[targetIndex],
        next[index],
      ];

      return next.map((field, order) => ({
        ...field,
        order,
      }));
    });
  };

  // Validate the form before saving or publishing.
  const validateForm = useCallback(() => {
    if (!title.trim()) {
      return "Please enter a form title.";
    }

    if (title.trim().length > 150) {
      return "Form title cannot exceed 150 characters.";
    }

    if (fields.length === 0) {
      return "Add at least one field before saving or publishing.";
    }

    const names = new Set();

    for (const field of fields) {
      if (!field.label?.trim()) {
        return "Every field must have a label.";
      }

      if (!field.name?.trim()) {
        return `Please add a field name for "${field.label}".`;
      }

      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.name)) {
        return `Invalid field name "${field.name}". Use letters, numbers and underscores, starting with a letter.`;
      }

      if (names.has(field.name)) {
        return `Duplicate field name "${field.name}". Each field name must be unique.`;
      }

      names.add(field.name);

      if (
  ["select", "radio", "checkbox"].includes(field.type) &&
  (!field.options ||
    field.options.filter((option) => option.trim()).length < 2)
) {
  return `Add at least two options to "${field.label}".`;
}
    }

    return "";
  }, [title, fields]);

  // Prepare API payload.
 
const getFormPayload = useCallback(
  () => ({
    eventId: selectedEventId,
    title: title.trim(),
    fields: fields.map((field, order) => ({
      ...field,
      label: field.label.trim(),
      name: field.name.trim(),
      order,
      options: ["select", "radio", "checkbox"].includes(field.type)
        ? (field.options || [])
            .map((option) => option.trim())
            .filter(Boolean)
        : [],
    })),
  }),
  [selectedEventId, title, fields]
);


  // Save registration form as draft.
  const saveForm = useCallback(async () => {
    if (!selectedEventId) {
      setError("Please select an event first.");
      return null;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return null;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = getFormPayload();

      const savedForm = formExists
        ? await updateRegistrationForm(selectedEventId, {
            title: payload.title,
            fields: payload.fields,
          })
        : await createRegistrationForm(payload);

      setFormExists(true);
      setTitle(savedForm.title || payload.title);
      setFields(savedForm.fields || payload.fields);
      setFormStatus(savedForm.status || "draft");

      setSuccess("Registration form saved successfully.");

      return savedForm;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save the registration form."
      );

      return null;
    } finally {
      setSaving(false);
    }
  }, [
    selectedEventId,
    validateForm,
    getFormPayload,
    formExists,
  ]);

  // Save draft button.
  const handleSaveDraft = async () => {
    if (isPublished || isBusy) return;

    await saveForm();
  };

  // Publish registration form.
  const handlePublish = async () => {
    if (isPublished || isBusy) return;

    try {
      setPublishing(true);
      setError("");
      setSuccess("");

      // Save the latest changes before publishing.
      const savedForm = await saveForm();

      if (!savedForm) return;

      const publishedForm = await publishRegistrationForm(
        selectedEventId
      );

      setFormStatus(publishedForm.status || "published");
      setFields(publishedForm.fields || savedForm.fields || []);
      setTitle(publishedForm.title || savedForm.title);
      setFormExists(true);

      setSuccess("Your registration form is now published!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to publish the registration form."
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--ef-primary)]">
              <FilePlus2 size={17} />
              Registration Management
            </div>

            <h1 className="ef-page-title">
              Registration Form Builder
            </h1>

            <p className="ef-page-description mt-1">
              Create a custom registration experience for your attendees.
            </p>
          </div>

          {formExists && (
            <div
              className={`ef-badge ${
                isPublished
                  ? "ef-badge-success"
                  : "ef-badge-warning"
              }`}
            >
              {isPublished ? (
                <CheckCircle2 size={14} />
              ) : (
                <AlertCircle size={14} />
              )}

              {isPublished ? "Published" : "Draft"}
            </div>
          )}
        </div>

        {/* Event selector */}
        <section className="ef-card p-5">
          <label
            className="ef-label"
            htmlFor="registration-event"
          >
            Select event
          </label>

          {loadingEvents ? (
            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--ef-text-muted)]">
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--ef-text-muted)]">
              You haven't created any events yet. Create an event before
              building its registration form.
            </p>
          ) : (
            <select
              id="registration-event"
              className="ef-input mt-2 max-w-xl"
              value={selectedEventId}
              onChange={(event) =>
                handleEventChange(event.target.value)
              }
              disabled={isBusy}
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.name || event.title || "Untitled event"}
                </option>
              ))}
            </select>
          )}
        </section>

        {/* Error message */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger)]/5 p-4 text-sm text-[var(--ef-danger)]">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <p>{error}</p>
          </div>
        )}

        {/* Success message */}
        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-success)]/20 bg-[var(--ef-success)]/5 p-4 text-sm text-[var(--ef-success)]">
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0"
            />
            <p>{success}</p>
          </div>
        )}

        {!loadingEvents && events.length > 0 && (
          <>
            {loadingForm ? (
              <div className="ef-card flex min-h-64 items-center justify-center gap-3">
                <LoaderCircle
                  size={22}
                  className="animate-spin text-[var(--ef-primary)]"
                />

                <span className="text-sm text-[var(--ef-text-muted)]">
                  Loading registration form...
                </span>
              </div>
            ) : (
              <>
                {/* Published form notice */}
                {isPublished && (
                  <div className="flex items-start gap-3 rounded-xl border border-[var(--ef-success)]/20 bg-[var(--ef-success)]/5 p-4">
                    <ShieldCheck
                      size={20}
                      className="mt-0.5 shrink-0 text-[var(--ef-success)]"
                    />

                    <div>
                      <p className="font-semibold text-[var(--ef-text)]">
                        Your form is published
                      </p>

                      <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                        Published forms are locked and cannot be edited.
                        Attendees can use this form to register.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                  {/* Form builder */}
                  <section className="space-y-5">
                    {/* Form settings */}
                    <div className="ef-card space-y-4 p-5">
                      <div>
                        <h2 className="text-lg font-semibold text-[var(--ef-text)]">
                          Form settings
                        </h2>

                        <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                          Set the title attendees will see.
                        </p>
                      </div>

                      <div>
                        <label
                          className="ef-label"
                          htmlFor="form-title"
                        >
                          Registration form title
                        </label>

                        <input
                          id="form-title"
                          className="ef-input mt-2"
                          value={title}
                          onChange={(event) =>
                            setTitle(event.target.value)
                          }
                          placeholder="e.g. Register for the event"
                          maxLength={150}
                          disabled={isPublished || isBusy}
                        />
                      </div>
                    </div>

                    {/* Registration fields */}
                    <div className="ef-card space-y-5 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-semibold text-[var(--ef-text)]">
                            Registration fields
                          </h2>

                          <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                            Add the information you need from attendees.
                          </p>
                        </div>

                        <span className="ef-badge ef-badge-info">
                          {fields.length} fields
                        </span>
                      </div>

                      {fields.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[var(--ef-border)] px-5 py-10 text-center">
                          <FilePlus2
                            size={30}
                            className="mx-auto text-[var(--ef-text-muted)]"
                          />

                          <h3 className="mt-3 font-semibold text-[var(--ef-text)]">
                            No fields added yet
                          </h3>

                          <p className="mt-1 text-sm text-[var(--ef-text-muted)]">
                            Start by adding your first registration field.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {fields.map((field, index) => (
                            <FormFieldEditor
                              key={`${selectedEventId}-${index}`}
                              field={field}
                              index={index}
                              total={fields.length}
                              onChange={handleFieldChange}
                              onRemove={handleRemoveField}
                              onMove={handleMoveField}
                              disabled={isPublished || isBusy}
                            />
                          ))}
                        </div>
                      )}

                      {!isPublished && (
                        <button
                          type="button"
                          onClick={handleAddField}
                          disabled={isBusy}
                          className="ef-btn ef-btn-outline w-full"
                        >
                          <Plus size={17} />
                          Add registration field
                        </button>
                      )}
                    </div>

                    {/* Form actions */}
                    {!isPublished && (
                      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={handleSaveDraft}
                          disabled={isBusy}
                          className="ef-btn ef-btn-secondary"
                        >
                          {saving ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Save size={17} />
                          )}

                          Save draft
                        </button>

                        <button
                          type="button"
                          onClick={handlePublish}
                          disabled={isBusy}
                          className="ef-btn ef-btn-primary"
                        >
                          {publishing ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Send size={17} />
                          )}

                          Publish form
                        </button>
                      </div>
                    )}
                  </section>

                  {/* Live preview */}
                  <aside className="space-y-4 xl:sticky xl:top-6">
                    <div className="flex items-center gap-2">
                      <Eye
                        size={18}
                        className="text-[var(--ef-primary)]"
                      />

                      <h2 className="font-semibold text-[var(--ef-text)]">
                        Live preview
                      </h2>
                    </div>

                    <FormPreview
                      title={title}
                      eventName={
                        selectedEvent?.name ||
                        selectedEvent?.title ||
                        ""
                      }
                      fields={fields}
                    />

                    <p className="text-xs leading-relaxed text-[var(--ef-text-muted)]">
                      Preview only. Attendees will see the published form
                      when they register for your event.
                    </p>
                  </aside>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RegistrationFormBuilder;


import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  FileText,
  Globe,
  LoaderCircle,
  PanelsTopLeft,
  Save,
  Sparkles,
} from "lucide-react";

import api from "../../services/api";
import {
  createLandingPage,
  getLandingPageByEventId,
  updateLandingPage,
} from "../../services/landingPage.service";

import DashboardLayout from "../../components/layout/DashboardLayout";
import SectionEditor from "../../components/landing-page/SectionEditor";

const initialTheme = {
  primaryColor: "#D97736",
  backgroundColor: "#FFFFFF",
  fontFamily: "Arial",
};

const templates = [
  {
    value: "default",
    label: "Classic",
    description: "A clean and professional event layout.",
  },
  {
    value: "modern",
    label: "Modern",
    description: "A contemporary layout for technology events.",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "A simple layout focused on event information.",
  },
];

function formatEventDate(date) {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const styles = {
    draft: "ef-badge-warning",
    published: "ef-badge-success",
  };

  return (
    <span className={styles[status] || "ef-badge"}>
      {status || "Not saved"}
    </span>
  );
}

function FormLabel({ children, htmlFor }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-semibold text-[var(--ef-text-primary)]"
    >
      {children}
    </label>
  );
}

export default function LandingPageEditor() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [landingPage, setLandingPage] = useState(null);

  const [title, setTitle] = useState("");
  const [template, setTemplate] = useState("default");
  const [theme, setTheme] = useState(initialTheme);

  // Dedicated state for landing page sections
  const [sections, setSections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load event and its landing page
  useEffect(() => {
    const controller = new AbortController();

    const loadEditor = async () => {
      try {
        setLoading(true);
        setError("");

        const eventResponse = await api.get(`/events/${eventId}`, {
          signal: controller.signal,
          params: {
            _t: Date.now(),
          },
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        if (controller.signal.aborted) return;

        const eventData = eventResponse.data.data;

        setEvent(eventData);
        setTitle(eventData.name || "");

        try {
          const pageResponse = await getLandingPageByEventId(eventId);

          if (controller.signal.aborted) return;

          const pageData = pageResponse.data;

          setLandingPage(pageData);
          setTitle(pageData.title || eventData.name || "");
          setTemplate(pageData.template || "default");

          setSections(pageData.sections || []);

          setTheme({
            primaryColor:
              pageData.theme?.primaryColor || initialTheme.primaryColor,
            backgroundColor:
              pageData.theme?.backgroundColor || initialTheme.backgroundColor,
            fontFamily:
              pageData.theme?.fontFamily || initialTheme.fontFamily,
          });
        } catch (pageError) {
          if (controller.signal.aborted) return;

          if (pageError.response?.status === 404) {
            setLandingPage(null);
            setSections([]);
            setTheme(initialTheme);
          } else {
            throw pageError;
          }
        }
      } catch (err) {
        if (err.code !== "ERR_CANCELED" && !controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
              "Unable to load the landing page editor."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEditor();

    return () => controller.abort();
  }, [eventId]);

  // Update theme fields
  const handleThemeChange = (field, value) => {
    setTheme((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Save landing page
  const handleSave = async (status = "draft") => {
    if (!event || saving) return;

    if (!title.trim()) {
      setError("Please enter a landing page title.");
      return;
    }

    if (title.trim().length > 150) {
      setError("Title cannot exceed 150 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const payload = {
        title: title.trim(),
        template,
        sections,
        theme,
      };

      let response;

      if (landingPage) {
        response = await updateLandingPage(eventId, {
          ...payload,
          status,
        });
      } else {
        response = await createLandingPage({
          eventId,
          ...payload,
        });

        // New landing pages are created as drafts.
        // Update their status if the user selected Publish.
        if (status === "published") {
          response = await updateLandingPage(eventId, {
            status: "published",
          });
        }
      }

      const savedPage = response.data;

      setLandingPage(savedPage);
      setTitle(savedPage.title || "");
      setTemplate(savedPage.template || "default");
      setSections(savedPage.sections || []);

      setTheme({
        primaryColor:
          savedPage.theme?.primaryColor || initialTheme.primaryColor,
        backgroundColor:
          savedPage.theme?.backgroundColor || initialTheme.backgroundColor,
        fontFamily:
          savedPage.theme?.fontFamily || initialTheme.fontFamily,
      });

      setSuccessMessage(
        savedPage.status === "published"
          ? "Landing page published successfully."
          : "Landing page saved successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save the landing page."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
          <LoaderCircle
            size={28}
            className="animate-spin text-primary"
          />
          <p className="text-sm text-[var(--ef-text-secondary)]">
            Preparing your landing page editor...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error && !event) {
    return (
      <DashboardLayout>
        <div className="ef-card mx-auto max-w-2xl rounded-2xl p-8 text-center">
          <AlertCircle
            size={30}
            className="mx-auto text-[var(--ef-danger)]"
          />

          <h2 className="mt-4 text-lg font-bold text-[var(--ef-text-primary)]">
            Unable to open editor
          </h2>

          <p className="mt-2 text-sm text-[var(--ef-text-secondary)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate("/landing-pages")}
            className="ef-btn ef-btn-primary mt-5"
          >
            <ArrowLeft size={16} />
            Back to Landing Pages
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
          onClick={() => navigate("/landing-pages")}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--ef-text-secondary)] transition hover:text-primary"
        >
          <ArrowLeft
            size={17}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to Landing Pages
        </button>

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.14em]">
                Landing Page Builder
              </span>
            </div>

            <h1 className="ef-page-title mt-2">
              {landingPage ? "Edit Landing Page" : "Create Landing Page"}
            </h1>

            <p className="ef-page-description mt-2">
              Customize the appearance and content of your event page.
            </p>
          </div>

          <StatusBadge status={landingPage?.status} />
        </div>

        {/* Event information */}
        <div className="ef-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-primary">
              <CalendarDays size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ef-text-muted)]">
                Selected Event
              </p>

              <h2 className="mt-1 text-lg font-bold text-[var(--ef-text-primary)]">
                {event?.name}
              </h2>

              <p className="mt-1 text-sm text-[var(--ef-text-secondary)]">
                {formatEventDate(event?.eventDate)}
                {event?.category ? ` · ${event.category}` : ""}
              </p>
            </div>
          </div>

          <span className="ef-badge">
            {event?.status || "Unknown"}
          </span>
        </div>

        {/* Success message */}
        {successMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--ef-success)] bg-[var(--ef-success-bg)] px-4 py-3 text-sm text-[var(--ef-success)]">
            <CheckCircle2 size={18} />
            {successMessage}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--ef-danger)] bg-[var(--ef-danger-bg)] px-4 py-3 text-sm text-[var(--ef-danger)]">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Page settings */}
        <div className="ef-card rounded-2xl p-5 sm:p-7">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-primary">
              <FileText size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-[var(--ef-text-primary)]">
                Page Settings
              </h2>

              <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                Configure your landing page's basic information.
              </p>
            </div>
          </div>

          <div className="max-w-2xl space-y-5">
            <div>
              <FormLabel htmlFor="landingTitle">
                Landing Page Title
              </FormLabel>

              <input
                id="landingTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
                placeholder="Enter landing page title"
                className="ef-input h-12 w-full rounded-xl px-4 text-sm"
              />

              <p className="mt-2 text-right text-xs text-[var(--ef-text-muted)]">
                {title.length}/150 characters
              </p>
            </div>

            <div>
              <FormLabel htmlFor="landingTemplate">
                Select Template
              </FormLabel>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {templates.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setTemplate(item.value)}
                    className={`rounded-xl border p-4 text-left transition ${
                      template === item.value
                        ? "border-primary bg-[var(--ef-primary-light)] shadow-[var(--ef-shadow-sm)]"
                        : "border-[var(--ef-border)] bg-[var(--ef-surface)] hover:border-primary"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <PanelsTopLeft
                        size={20}
                        className={
                          template === item.value
                            ? "text-primary"
                            : "text-[var(--ef-text-muted)]"
                        }
                      />

                      {template === item.value && (
                        <CheckCircle2
                          size={17}
                          className="text-primary"
                        />
                      )}
                    </div>

                    <p className="mt-3 text-sm font-bold text-[var(--ef-text-primary)]">
                      {item.label}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--ef-text-muted)]">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content Builder */}
        <SectionEditor
          sections={sections}
          onChange={setSections}
        />

        {/* Theme settings */}
        <div className="ef-card rounded-2xl p-5 sm:p-7">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ef-secondary-light)] text-[var(--ef-secondary)]">
              <Sparkles size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-[var(--ef-text-primary)]">
                Theme Settings
              </h2>

              <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                Customize the colors and typography of your page.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <FormLabel htmlFor="primaryColor">
                Primary Color
              </FormLabel>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3">
                <input
                  id="primaryColor"
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) =>
                    handleThemeChange("primaryColor", e.target.value)
                  }
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                />

                <span className="text-sm font-medium text-[var(--ef-text-secondary)]">
                  {theme.primaryColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div>
              <FormLabel htmlFor="backgroundColor">
                Background Color
              </FormLabel>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] px-3">
                <input
                  id="backgroundColor"
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) =>
                    handleThemeChange("backgroundColor", e.target.value)
                  }
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                />

                <span className="text-sm font-medium text-[var(--ef-text-secondary)]">
                  {theme.backgroundColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div>
              <FormLabel htmlFor="fontFamily">
                Font Family
              </FormLabel>

              <select
                id="fontFamily"
                value={theme.fontFamily}
                onChange={(e) =>
                  handleThemeChange("fontFamily", e.target.value)
                }
                className="ef-input h-12 w-full rounded-xl px-4 text-sm"
              >
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
                <option value="Times New Roman">Times New Roman</option>
              </select>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="ef-card overflow-hidden rounded-2xl">
          <div className="border-b border-[var(--ef-border)] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ef-surface-muted)] text-[var(--ef-text-secondary)]">
                <Globe size={19} />
              </div>

              <div>
                <h2 className="text-base font-bold text-[var(--ef-text-primary)]">
                  Basic Preview
                </h2>

                <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                  Preview your selected colors and typography.
                </p>
              </div>
            </div>
          </div>

          <div
            className="p-6 sm:p-10"
            style={{
              backgroundColor: theme.backgroundColor,
              fontFamily: theme.fontFamily,
            }}
          >
            <div className="mx-auto max-w-2xl text-center">
              <span
                className="inline-block rounded-full px-4 py-2 text-xs font-bold"
                style={{
                  backgroundColor: theme.primaryColor,
                  color: "#FFFFFF",
                }}
              >
                {event?.category || "EVENT"}
              </span>

              <h2
                className="mt-5 text-2xl font-bold sm:text-3xl"
                style={{ color: theme.primaryColor }}
              >
                {title || "Your Landing Page Title"}
              </h2>

              <p className="mt-3 text-sm leading-7 text-[var(--ef-text-secondary)]">
                {event?.description ||
                  "Your event description will appear here."}
              </p>

              {/* Display saved-in-state sections in the preview */}
              <div className="mt-8 space-y-5 text-left">
                {sections.map((section, index) => (
                  <div key={section._id || `${section.type}-${index}`}>
                    {section.type === "heading" && (
                      <h3
                        className="font-bold"
                        style={{ color: theme.primaryColor }}
                      >
                        {section.content?.text}
                      </h3>
                    )}

                    {section.type === "paragraph" && (
                      <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--ef-text-secondary)]">
                        {section.content?.text}
                      </p>
                    )}

                    {section.type === "image" &&
                      section.content?.url && (
                        <figure>
                          <img
                            src={section.content.url}
                            alt={section.content.alt || ""}
                            className="max-h-80 w-full rounded-xl object-cover"
                          />
                          {section.content.caption && (
                            <figcaption className="mt-2 text-center text-xs text-[var(--ef-text-muted)]">
                              {section.content.caption}
                            </figcaption>
                          )}
                        </figure>
                      )}

                    {section.type === "agenda" && (
                      <div className="space-y-3">
                        <h3
                          className="font-bold"
                          style={{ color: theme.primaryColor }}
                        >
                          Event Agenda
                        </h3>
                        {(section.content?.items || []).map((item, itemIndex) => (
                          <div key={itemIndex}>
                            <p className="text-sm font-semibold">
                              {item.time} · {item.title}
                            </p>
                            <p className="text-sm text-[var(--ef-text-secondary)]">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === "speakers" && (
                      <div className="space-y-3">
                        <h3
                          className="font-bold"
                          style={{ color: theme.primaryColor }}
                        >
                          Speakers
                        </h3>
                        {(section.content?.items || []).map((item, itemIndex) => (
                          <div key={itemIndex}>
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name || "Speaker"}
                                className="mb-2 h-16 w-16 rounded-full object-cover"
                              />
                            )}
                            <p className="text-sm font-semibold">
                              {item.name}
                            </p>
                            <p className="text-xs text-[var(--ef-text-muted)]">
                              {item.role}
                            </p>
                            <p className="text-sm text-[var(--ef-text-secondary)]">
                              {item.bio}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === "custom" && (
                      <div>
                        <h3
                          className="font-bold"
                          style={{ color: theme.primaryColor }}
                        >
                          {section.content?.title}
                        </h3>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--ef-text-secondary)]">
                          {section.content?.text}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div
                className="mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
                style={{
                  backgroundColor: theme.primaryColor,
                  color: "#FFFFFF",
                }}
              >
                Register for Event
                <ArrowRight size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* Save actions */}
        <div className="ef-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="text-sm font-bold text-[var(--ef-text-primary)]">
              Ready to save your landing page?
            </h3>

            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              You can continue editing after saving as a draft.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => handleSave("draft")}
              disabled={saving}
              className="ef-btn ef-btn-outline justify-center"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              Save Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave("published")}
              disabled={saving}
              className="ef-btn ef-btn-primary justify-center"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Globe size={16} />
              )}
              Publish Page
            </button>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

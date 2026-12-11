
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Mic2,
  Ticket,
  Sparkles,
} from "lucide-react";

import { getPublishedLandingPage } from "../../services/landingPage.service";
import { getPublicEvent } from "../../services/publicEvent.service";

const PublicLandingPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [page, setPage] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // 1. FETCH PUBLIC EVENT AND LANDING PAGE
  // =========================================

  useEffect(() => {
    let isMounted = true;

    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");

        const [pageResponse, eventData] = await Promise.all([
          getPublishedLandingPage(eventId),
          getPublicEvent(eventId),
        ]);

        if (!isMounted) return;

        const pageData =
          pageResponse?.data?.data ||
          pageResponse?.data ||
          pageResponse;

        if (!pageData || pageData.status !== "published") {
          throw new Error("This event page is not available.");
        }

        setPage(pageData);
        setEvent(eventData?.data || eventData);
      } catch (err) {
        if (!isMounted) return;

        console.error("Public landing page error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load this event page."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPage();

    return () => {
      isMounted = false;
    };
  }, [eventId]);

  // =========================================
  // 2. REGISTRATION NAVIGATION
  // =========================================

  const registerForEvent = () => {
    navigate(`/events/${eventId}/register`);
  };

  // =========================================
  // 3. LOADING STATE
  // =========================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF9F1] p-6">
        <div className="text-center">
          <LoaderCircle
            size={42}
            className="mx-auto animate-spin text-[#D97736]"
          />

          <p className="mt-5 text-sm font-medium text-[#88766A]">
            Preparing your event experience...
          </p>
        </div>
      </main>
    );
  }

  // =========================================
  // 4. ERROR STATE
  // =========================================

  if (error || !page) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF9F1] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#EDE1D5] bg-white p-10 text-center shadow-sm">
          <AlertCircle
            size={42}
            className="mx-auto text-[#D97736]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#332923]">
            Event Page Unavailable
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#88766A]">
            {error || "This event page could not be found."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-7 rounded-xl bg-[#D97736] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#BD642B]"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  // =========================================
  // 5. DYNAMIC EVENT THEME
  // =========================================

  const theme = page.theme || {};

  const primaryColor = theme.primaryColor || "#D97736";
  const backgroundColor = theme.backgroundColor || "#FFF9F1";
  const fontFamily = theme.fontFamily || "Georgia";

  const sections = [...(page.sections || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  const eventTitle =
    page.title ||
    event?.name ||
    event?.title ||
    "Our Featured Event";

  const eventDate = event?.eventDate
    ? new Date(event.eventDate)
    : null;

  const formattedDate =
    eventDate && !Number.isNaN(eventDate.getTime())
      ? eventDate.toLocaleDateString("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Date to be announced";

  const eventTime = event?.startTime
    ? `${event.startTime}${
        event?.endTime ? ` – ${event.endTime}` : ""
      }`
    : "Time to be announced";

  const eventLocation =
    event?.mode === "online"
      ? "Online Event"
      : event?.venue || "Venue to be announced";

  // =========================================
  // 6. REUSABLE SECTION HEADING
  // =========================================

  const SectionHeading = ({ eyebrow, title, icon: Icon }) => (
    <div className="mb-8">
      <div
        className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]"
        style={{ color: primaryColor }}
      >
        {Icon && <Icon size={17} />}
        {eyebrow}
      </div>

      <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#332923] sm:text-4xl">
        {title}
      </h2>

      <div
        className="mt-5 h-1 w-14 rounded-full"
        style={{ backgroundColor: primaryColor }}
      />
    </div>
  );

  // =========================================
  // 7. DYNAMIC SECTION RENDERING
  // =========================================

  const renderSection = (section) => {
    const content = section.content || {};

    switch (section.type) {
      // ---------- HEADING ----------

      case "heading": {
        const level = ["h1", "h2", "h3", "h4"].includes(
          content.level
        )
          ? content.level
          : "h2";

        const HeadingTag = level;

        const headingSize = {
          h1: "text-4xl sm:text-5xl",
          h2: "text-3xl sm:text-4xl",
          h3: "text-2xl sm:text-3xl",
          h4: "text-xl sm:text-2xl",
        };

        return (
          <div key={section._id} className="w-full py-2">
            <HeadingTag
              className={`${headingSize[level]} font-bold leading-tight tracking-tight`}
              style={{ color: primaryColor }}
            >
              {content.text}
            </HeadingTag>
          </div>
        );
      }

      // ---------- PARAGRAPH ----------

      case "paragraph":
        return (
          <p
            key={section._id}
            className="w-full max-w-4xl text-base leading-8 text-[#75685E] sm:text-lg"
          >
            {content.text}
          </p>
        );

      // ---------- AGENDA ----------

      case "agenda":
        return (
          <section
            key={section._id}
            className="w-full py-5"
          >
            <SectionHeading
              eyebrow="The Schedule"
              title="Event Agenda"
              icon={CalendarCheck}
            />

            <div className="space-y-4">
              {(content.items || []).map((item, index) => (
                <article
                  key={index}
                  className="group w-full rounded-2xl border border-[#EDE1D5] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                    <div
                      className="flex min-w-28 shrink-0 items-center justify-center rounded-xl px-4 py-3 text-sm font-bold"
                      style={{
                        color: primaryColor,
                        backgroundColor: `${primaryColor}15`,
                      }}
                    >
                      {item.time || `Session ${index + 1}`}
                    </div>

                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-[#332923] sm:text-xl">
                          {item.title}
                        </h3>

                        {item.description && (
                          <p className="mt-2 text-sm leading-7 text-[#82746A]">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="hidden shrink-0 text-[#B7A99D] transition group-hover:-translate-y-1 group-hover:translate-x-1 sm:block"
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>
        );

      // ---------- SPEAKERS ----------

      case "speakers":
        return (
          <section
            key={section._id}
            className="w-full py-5"
          >
            <SectionHeading
              eyebrow="Meet The Experts"
              title="Our Speakers"
              icon={Mic2}
            />

            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(content.items || []).map((speaker, index) => (
                <article
                  key={index}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EDE1D5] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div
                    className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden"
                    style={{
                      backgroundColor: `${primaryColor}12`,
                    }}
                  >
                    {speaker.image ? (
                      <img
                        src={speaker.image}
                        alt={speaker.name || "Event speaker"}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="flex h-24 w-24 items-center justify-center rounded-full text-4xl font-bold"
                        style={{
                          backgroundColor: `${primaryColor}20`,
                          color: primaryColor,
                        }}
                      >
                        {speaker.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div
                      className="mb-3 h-1 w-10 rounded-full"
                      style={{ backgroundColor: primaryColor }}
                    />

                    <h3 className="text-xl font-bold text-[#332923]">
                      {speaker.name}
                    </h3>

                    {speaker.role && (
                      <p
                        className="mt-2 text-sm font-semibold"
                        style={{ color: primaryColor }}
                      >
                        {speaker.role}
                      </p>
                    )}

                    {speaker.bio && (
                      <p className="mt-4 text-sm leading-7 text-[#82746A]">
                        {speaker.bio}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  // =========================================
  // 8. MAIN PUBLIC LANDING PAGE
  // =========================================

  return (
    <main
      className="min-h-screen w-full overflow-x-hidden"
      style={{
        backgroundColor,
        fontFamily,
        "--ef-primary": primaryColor,
      }}
    >
      {/* =====================================
          NAVIGATION
      ====================================== */}

      <header
        className="sticky top-0 z-40 w-full border-b backdrop-blur-xl"
        style={{
          backgroundColor: `${backgroundColor}F5`,
          borderColor: `${primaryColor}20`,
        }}
      >
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: primaryColor }}
          >
            <Sparkles size={23} />
            EventFlow
          </a>

          <button
            type="button"
            onClick={registerForEvent}
            className="group inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:px-5"
            style={{ backgroundColor: primaryColor }}
          >
            Register Now

            <ArrowRight
              size={17}
              className="transition group-hover:translate-x-1"
            />
          </button>
        </div>
      </header>

      {/* =====================================
          HERO SECTION
      ====================================== */}

      <section
        id="top"
        className="relative w-full overflow-hidden px-4 py-16 sm:px-6 sm:py-24"
      >
        {/* Decorative backgrounds */}

        <div
          className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full blur-3xl"
          style={{ backgroundColor: `${primaryColor}12` }}
        />

        <div
          className="pointer-events-none absolute -bottom-32 -left-32 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${primaryColor}10` }}
        />

        <div className="relative mx-auto w-full max-w-5xl">
          <div className="w-full max-w-4xl">
            {/* Event Category */}

            <div
              className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.18em]"
              style={{
                color: primaryColor,
                backgroundColor: `${primaryColor}10`,
                borderColor: `${primaryColor}30`,
              }}
            >
              <Sparkles size={15} />
              {event?.category || "Featured Event"}
            </div>

            {/* Event Title */}

            <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-tight text-[#332923] sm:text-6xl lg:text-7xl">
              {eventTitle}

              <span style={{ color: primaryColor }}>.</span>
            </h1>

            {/* Event Description */}

            {event?.description && (
              <p className="mt-6 max-w-3xl text-base leading-8 text-[#75685E] sm:text-lg">
                {event.description}
              </p>
            )}

            {/* Hero Buttons */}

            <div className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={registerForEvent}
                className="group inline-flex items-center gap-3 rounded-xl px-6 py-4 text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:px-7"
                style={{ backgroundColor: primaryColor }}
              >
                Reserve Your Seat

                <ArrowRight
                  size={19}
                  className="transition group-hover:translate-x-1"
                />
              </button>

              <a
                href="#event-details"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E6D8CB] px-6 py-4 text-sm font-bold text-[#57483D] transition hover:bg-white sm:px-7"
              >
                Explore Event
                <ArrowUpRight size={17} />
              </a>
            </div>

            {/* Hero Caption */}

            <div className="mt-10 flex items-center gap-3 text-sm text-[#88766A]">
              <span
                className="h-1.5 w-10 rounded-full"
                style={{ backgroundColor: primaryColor }}
              />

              An experience worth being part of.
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          EVENT INFORMATION CARDS
      ====================================== */}

      <section
        id="event-details"
        className="w-full px-4 pb-16 sm:px-6"
      >
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: CalendarDays,
              label: "Event Date",
              value: formattedDate,
            },
            {
              icon: Clock,
              label: "Event Time",
              value: eventTime,
            },
            {
              icon: MapPin,
              label: "Location",
              value: eventLocation,
            },
            {
              icon: Ticket,
              label: "Event Category",
              value: event?.category || "General Event",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.label}
                className="flex min-w-0 flex-col rounded-2xl border border-[#EDE1D5] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6"
              >
                <div
                  className="mb-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor,
                  }}
                >
                  <Icon size={23} />
                </div>

                <p className="text-xs font-bold uppercase tracking-widest text-[#A18F81]">
                  {item.label}
                </p>

                <h3 className="mt-2 break-words text-sm font-bold leading-6 text-[#332923] sm:text-base">
                  {item.value}
                </h3>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================
          DYNAMIC LANDING PAGE SECTIONS
      ====================================== */}

      <section className="w-full px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 sm:gap-14">
          {sections.map((section) => renderSection(section))}
        </div>
      </section>

      {/* =====================================
          REGISTRATION CTA
      ====================================== */}

      <section className="w-full px-4 py-16 sm:px-6 sm:py-20">
        <div
          className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl px-6 py-14 text-center shadow-lg sm:px-12 sm:py-20"
          style={{ backgroundColor: primaryColor }}
        >
          {/* Decorative elements */}

          <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full border-[40px] border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 -left-20 h-72 w-72 rounded-full border-[40px] border-white/10" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white">
              <Users size={32} />
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.22em] text-white/75">
              Your Next Experience Starts Here
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-tight text-white sm:text-5xl">
              Be Part of {eventTitle}
            </h2>

            <p className="mt-5 text-sm leading-8 text-white/85 sm:text-base">
              Reserve your place and join us for an unforgettable experience.
              We look forward to seeing you there.
            </p>

            <button
              type="button"
              onClick={registerForEvent}
              className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:px-8"
              style={{ color: primaryColor }}
            >
              Register for the Event

              <ArrowRight
                size={19}
                className="transition group-hover:translate-x-1"
              />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================
          FOOTER
      ====================================== */}

      <footer className="w-full border-t border-[#EDE1D5] bg-white/60 px-4 py-8 sm:px-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div
            className="flex items-center gap-2 text-lg font-bold"
            style={{ color: primaryColor }}
          >
            <Sparkles size={20} />
            EventFlow
          </div>

          <p className="text-center text-xs text-[#948477]">
            Powered by EventFlow · Bringing people and ideas together.
          </p>

          <a
            href="#top"
            className="text-sm font-semibold text-[#75685E] transition hover:opacity-70"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </main>
  );
};

export default PublicLandingPage;

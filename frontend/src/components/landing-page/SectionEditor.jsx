
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Heading,
  Image,
  Layers,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

const sectionTypes = [
  {
    type: "heading",
    label: "Heading",
    description: "Add a title or subtitle",
    icon: Heading,
  },
  {
    type: "paragraph",
    label: "Paragraph",
    description: "Add descriptive text",
    icon: AlignLeft,
  },
  {
    type: "image",
    label: "Image",
    description: "Add an image using its URL",
    icon: Image,
  },
  {
    type: "agenda",
    label: "Agenda",
    description: "Add event sessions",
    icon: CalendarDays,
  },
  {
    type: "speakers",
    label: "Speakers",
    description: "Introduce event speakers",
    icon: Users,
  },
  {
    type: "custom",
    label: "Custom",
    description: "Add custom content",
    icon: Layers,
  },
];

const createSection = (type, order) => {
  const contentDefaults = {
    heading: { text: "New Heading", level: "h2" },
    paragraph: { text: "" },
    image: { url: "", alt: "", caption: "" },
    agenda: { items: [{ time: "", title: "", description: "" }] },
    speakers: {
      items: [{ name: "", role: "", bio: "", image: "" }],
    },
    custom: { title: "", text: "" },
  };

  return {
    type,
    content: contentDefaults[type],
    order,
  };
};

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[var(--ef-text-secondary)]">
        {label}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      value={value || ""}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="ef-input h-11 w-full rounded-xl px-3 text-sm"
    />
  );
}

function TextArea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value || ""}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="ef-input w-full resize-y rounded-xl px-3 py-3 text-sm"
    />
  );
}

export default function SectionEditor({
  sections = [],
  onChange,
}) {
  const updateSections = (nextSections) => {
    onChange(
      nextSections.map((section, index) => ({
        ...section,
        order: index,
      }))
    );
  };

  const addSection = (type) => {
    updateSections([
      ...sections,
      createSection(type, sections.length),
    ]);
  };

  const updateSection = (index, updates) => {
    updateSections(
      sections.map((section, currentIndex) =>
        currentIndex === index
          ? { ...section, ...updates }
          : section
      )
    );
  };

  const updateContent = (index, updates) => {
    const section = sections[index];

    updateSection(index, {
      content: {
        ...section.content,
        ...updates,
      },
    });
  };

  const removeSection = (index) => {
    updateSections(
      sections.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const moveSection = (index, direction) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const nextSections = [...sections];

    [nextSections[index], nextSections[targetIndex]] = [
      nextSections[targetIndex],
      nextSections[index],
    ];

    updateSections(nextSections);
  };

  const updateListItem = (sectionIndex, itemIndex, updates) => {
    const section = sections[sectionIndex];
    const items = [...(section.content.items || [])];

    items[itemIndex] = {
      ...items[itemIndex],
      ...updates,
    };

    updateContent(sectionIndex, { items });
  };

  const addListItem = (sectionIndex) => {
    const section = sections[sectionIndex];
    const items = [...(section.content.items || [])];

    const newItem =
      section.type === "agenda"
        ? { time: "", title: "", description: "" }
        : { name: "", role: "", bio: "", image: "" };

    updateContent(sectionIndex, {
      items: [...items, newItem],
    });
  };

  const removeListItem = (sectionIndex, itemIndex) => {
    const section = sections[sectionIndex];

    updateContent(sectionIndex, {
      items: section.content.items.filter(
        (_, index) => index !== itemIndex
      ),
    });
  };

  return (
    <div className="ef-card rounded-2xl p-5 sm:p-7">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-primary">
            <Layers size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[var(--ef-text-primary)]">
              Content Builder
            </h2>
            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Build your event page using reusable content sections.
            </p>
          </div>
        </div>
      </div>

      {/* Add section options */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sectionTypes.map(({ type, label, description, icon: Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => addSection(type)}
            className="group flex items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-3 text-left transition hover:border-primary hover:bg-[var(--ef-primary-light)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ef-surface-muted)] text-primary transition group-hover:bg-[var(--ef-surface)]">
              <Icon size={19} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-[var(--ef-text-primary)]">
                {label}
              </span>
              <span className="mt-1 block text-xs text-[var(--ef-text-muted)]">
                {description}
              </span>
            </span>

            <Plus size={17} className="text-primary" />
          </button>
        ))}
      </div>

      {/* Section list */}
      <div className="mt-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--ef-text-primary)]">
            Your Sections
          </h3>

          <span className="text-xs text-[var(--ef-text-muted)]">
            {sections.length} sections
          </span>
        </div>

        {sections.length === 0 && (
          <div className="rounded-xl border border-dashed border-[var(--ef-border)] px-5 py-10 text-center">
            <Layers
              size={26}
              className="mx-auto text-[var(--ef-text-muted)]"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--ef-text-primary)]">
              No sections added yet
            </p>
            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Select a section type above to start building your page.
            </p>
          </div>
        )}

        {sections.map((section, index) => (
          <div
            key={section._id || `${section.type}-${index}`}
            className="overflow-hidden rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--ef-border)] bg-[var(--ef-surface-muted)] px-4 py-3">
              <div>
                <p className="text-sm font-bold capitalize text-[var(--ef-text-primary)]">
                  {index + 1}. {section.type}
                </p>
                <p className="text-[11px] text-[var(--ef-text-muted)]">
                  Content section
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveSection(index, -1)}
                  className="rounded-lg p-2 text-[var(--ef-text-secondary)] hover:bg-[var(--ef-surface)] disabled:opacity-30"
                  aria-label="Move section up"
                >
                  <ArrowUp size={16} />
                </button>

                <button
                  type="button"
                  disabled={index === sections.length - 1}
                  onClick={() => moveSection(index, 1)}
                  className="rounded-lg p-2 text-[var(--ef-text-secondary)] hover:bg-[var(--ef-surface)] disabled:opacity-30"
                  aria-label="Move section down"
                >
                  <ArrowDown size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => removeSection(index)}
                  className="rounded-lg p-2 text-[var(--ef-danger)] hover:bg-[var(--ef-danger-bg)]"
                  aria-label="Delete section"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-4">
              {section.type === "heading" && (
                <>
                  <Field label="Heading Text">
                    <TextInput
                      value={section.content.text}
                      placeholder="Enter heading"
                      onChange={(value) =>
                        updateContent(index, { text: value })
                      }
                    />
                  </Field>

                  <Field label="Heading Level">
                    <select
                      value={section.content.level || "h2"}
                      onChange={(event) =>
                        updateContent(index, {
                          level: event.target.value,
                        })
                      }
                      className="ef-input h-11 w-full rounded-xl px-3 text-sm"
                    >
                      <option value="h1">Heading 1</option>
                      <option value="h2">Heading 2</option>
                      <option value="h3">Heading 3</option>
                    </select>
                  </Field>
                </>
              )}

              {section.type === "paragraph" && (
                <Field label="Paragraph Text">
                  <TextArea
                    value={section.content.text}
                    placeholder="Write your event description..."
                    onChange={(value) =>
                      updateContent(index, { text: value })
                    }
                    rows={5}
                  />
                </Field>
              )}

              {section.type === "image" && (
                <>
                  <Field label="Image URL">
                    <TextInput
                      value={section.content.url}
                      placeholder="https://example.com/image.jpg"
                      onChange={(value) =>
                        updateContent(index, { url: value })
                      }
                    />
                  </Field>

                  <Field label="Alternative Text">
                    <TextInput
                      value={section.content.alt}
                      placeholder="Describe the image"
                      onChange={(value) =>
                        updateContent(index, { alt: value })
                      }
                    />
                  </Field>

                  <Field label="Image Caption">
                    <TextInput
                      value={section.content.caption}
                      placeholder="Optional image caption"
                      onChange={(value) =>
                        updateContent(index, { caption: value })
                      }
                    />
                  </Field>
                </>
              )}

              {(section.type === "agenda" ||
                section.type === "speakers") && (
                <div className="space-y-4">
                  {(section.content.items || []).map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className="space-y-3 rounded-xl border border-[var(--ef-border)] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[var(--ef-text-primary)]">
                          {section.type === "agenda"
                            ? `Session ${itemIndex + 1}`
                            : `Speaker ${itemIndex + 1}`}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            removeListItem(index, itemIndex)
                          }
                          className="rounded-lg p-2 text-[var(--ef-danger)] hover:bg-[var(--ef-danger-bg)]"
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {section.type === "agenda" ? (
                        <>
                          <Field label="Time">
                            <TextInput
                              value={item.time}
                              placeholder="10:00 AM"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  time: value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Session Title">
                            <TextInput
                              value={item.title}
                              placeholder="Opening Keynote"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  title: value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Description">
                            <TextArea
                              value={item.description}
                              placeholder="Describe this session"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  description: value,
                                })
                              }
                            />
                          </Field>
                        </>
                      ) : (
                        <>
                          <Field label="Speaker Name">
                            <TextInput
                              value={item.name}
                              placeholder="Speaker name"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  name: value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Role">
                            <TextInput
                              value={item.role}
                              placeholder="CEO, Company"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  role: value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Biography">
                            <TextArea
                              value={item.bio}
                              placeholder="Speaker biography"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  bio: value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Profile Image URL">
                            <TextInput
                              value={item.image}
                              placeholder="https://example.com/speaker.jpg"
                              onChange={(value) =>
                                updateListItem(index, itemIndex, {
                                  image: value,
                                })
                              }
                            />
                          </Field>
                        </>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addListItem(index)}
                    className="ef-btn ef-btn-outline w-full justify-center"
                  >
                    <Plus size={15} />
                    Add {section.type === "agenda" ? "Session" : "Speaker"}
                  </button>
                </div>
              )}

              {section.type === "custom" && (
                <>
                  <Field label="Custom Section Title">
                    <TextInput
                      value={section.content.title}
                      placeholder="Enter section title"
                      onChange={(value) =>
                        updateContent(index, { title: value })
                      }
                    />
                  </Field>

                  <Field label="Custom Content">
                    <TextArea
                      value={section.content.text}
                      placeholder="Enter your custom content..."
                      onChange={(value) =>
                        updateContent(index, { text: value })
                      }
                      rows={5}
                    />
                  </Field>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

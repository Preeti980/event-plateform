
import {
  GripVertical,
  Trash2,
  ChevronUp,
  ChevronDown,
  Plus,
  X,
} from "lucide-react";

const FIELD_TYPES = [
  { value: "text", label: "Short Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone Number" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Long Text" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Radio Button" },
  { value: "checkbox", label: "Checkbox (Multiple Choice)" },
  { value: "date", label: "Date" },
];

const inputClass = "ef-input w-full";

const labelClass =
  "mb-2 block text-xs font-semibold text-[var(--ef-text-secondary)]";

const createFieldName = (value) => {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
};

export default function FormFieldEditor({
  field,
  index,
  total,
  onChange,
  onRemove,
  onMove,
  disabled = false,
}) {
  const handleChange = (key, value) => {
    if (disabled) return;

    onChange(index, {
      ...field,
      [key]: value,
    });
  };

  const handleLabelChange = (value) => {
    if (disabled) return;

    const previousGeneratedName = createFieldName(field.label || "");
    const currentName = field.name || "";

    const updatedName =
      !currentName || currentName === previousGeneratedName
        ? createFieldName(value)
        : currentName;

    onChange(index, {
      ...field,
      label: value,
      name: updatedName,
    });
  };

  const handleAddOption = () => {
    if (disabled) return;

    handleChange("options", [...(field.options || []), ""]);
  };

  const handleOptionChange = (optionIndex, value) => {
    if (disabled) return;

    const updatedOptions = [...(field.options || [])];
    updatedOptions[optionIndex] = value;

    handleChange("options", updatedOptions);
  };

  const handleRemoveOption = (optionIndex) => {
    if (disabled) return;

    const updatedOptions = (field.options || []).filter(
      (_, i) => i !== optionIndex
    );

    handleChange("options", updatedOptions);
  };

  const supportsOptions = ["select", "radio", "checkbox"].includes(
    field.type
  );

  const optionHeading = {
    select: "Dropdown Options",
    radio: "Radio Button Options",
    checkbox: "Checkbox Options",
  };

  const handleTypeChange = (newType) => {
    const previousSupportsOptions = supportsOptions;
    const newSupportsOptions = ["select", "radio", "checkbox"].includes(
      newType
    );

    onChange(index, {
      ...field,
      type: newType,
      options: newSupportsOptions
        ? previousSupportsOptions && field.options?.length
          ? field.options
          : [""]
        : [],
    });
  };

  const placeholderByType = {
  text: "Enter your answer",
  email: "Enter your email address",
  phone: "Enter your phone number",
  number: "Enter a number",
  textarea: "Enter your response",
  select: "Select an option",
  radio: "Select an option",
  checkbox: "Select your interests",
  date: "Select a date",
};
  return (
    <div className="ef-card overflow-hidden rounded-2xl border border-[var(--ef-border)]">
      {/* Field Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/60 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <GripVertical size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[var(--ef-text-primary)]">
              Field {index + 1}: {field.label || "Untitled Field"}
            </p>

            <p className="text-xs text-[var(--ef-text-muted)]">
              {FIELD_TYPES.find((item) => item.value === field.type)?.label ||
                "Custom Field"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={disabled || index === 0}
            title="Move field up"
            aria-label="Move field up"
            className="rounded-lg p-2 text-[var(--ef-text-muted)] transition hover:bg-[var(--ef-surface)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronUp size={17} />
          </button>

          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={disabled || index === total - 1}
            title="Move field down"
            aria-label="Move field down"
            className="rounded-lg p-2 text-[var(--ef-text-muted)] transition hover:bg-[var(--ef-surface)] hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronDown size={17} />
          </button>

          <button
            type="button"
            onClick={() => onRemove(index)}
            disabled={disabled}
            title="Remove field"
            aria-label="Remove field"
            className="rounded-lg p-2 text-[var(--ef-danger)] transition hover:bg-[var(--ef-danger-bg)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      {/* Field Configuration */}
      <div className="space-y-5 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Label */}
          <div>
            <label className={labelClass}>Field Label *</label>

            <input
              type="text"
              value={field.label || ""}
              onChange={(e) => handleLabelChange(e.target.value)}
              placeholder="e.g. Full Name"
              maxLength={100}
              disabled={disabled}
              className={inputClass}
            />
          </div>

          {/* Field Type */}
          <div>
            <label className={labelClass}>Field Type *</label>

            <select
              value={field.type || "text"}
              onChange={(e) => handleTypeChange(e.target.value)}
              disabled={disabled}
              className={inputClass}
            >
              {FIELD_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Field Name */}
        <div>
          <label className={labelClass}>Field Name *</label>

          <input
            type="text"
            value={field.name || ""}
            onChange={(e) =>
              handleChange(
                "name",
                e.target.value
                  .replace(/[^a-zA-Z0-9_]/g, "")
                  .replace(/^[^a-zA-Z]+/, "")
              )
            }
            placeholder="e.g. full_name"
            disabled={disabled}
            className={inputClass}
          />

          <p className="mt-1.5 text-xs text-[var(--ef-text-muted)]">
            Used as the key in attendee registration answers. Start with a
            letter and use only letters, numbers or underscores.
          </p>
        </div>

        {/* Placeholder */}
        <div>
          <label className={labelClass}>Placeholder</label>

          <input
            type="text"
            value={field.placeholder || ""}
            onChange={(e) => handleChange("placeholder", e.target.value)}
           placeholder={placeholderByType[field.type] || "Enter your answer"}
            disabled={disabled}
            className={inputClass}
          />
        </div>

        {/* Options Configuration */}
        {supportsOptions && (
          <div className="rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface-muted)]/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--ef-text-primary)]">
                  {optionHeading[field.type]}
                </p>

                <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
                  {field.type === "checkbox"
                    ? "Attendees can select multiple choices."
                    : "Attendees can select one choice."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddOption}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-light px-3 py-2 text-xs font-semibold text-primary transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={14} />
                Add Option
              </button>
            </div>

            <div className="space-y-2">
              {(field.options || []).map((option, optionIndex) => (
                <div
                  key={optionIndex}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={option}
                    onChange={(e) =>
                      handleOptionChange(optionIndex, e.target.value)
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    disabled={disabled}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveOption(optionIndex)}
                    disabled={
                      disabled || (field.options || []).length <= 1
                    }
                    title="Remove option"
                    aria-label={`Remove option ${optionIndex + 1}`}
                    className="rounded-lg p-2 text-[var(--ef-danger)] transition hover:bg-[var(--ef-danger-bg)] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Required Toggle */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--ef-border)] pt-4">
          <div>
            <p className="text-sm font-semibold text-[var(--ef-text-primary)]">
              Required Field
            </p>

            <p className="mt-1 text-xs text-[var(--ef-text-muted)]">
              Attendees must complete this field before registering.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(field.required)}
            aria-label="Required field"
            disabled={disabled}
            onClick={() => handleChange("required", !field.required)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              field.required
                ? "bg-primary"
                : "bg-[var(--ef-border-strong)]"
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                field.required ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

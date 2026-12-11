
import { useId } from "react";

export default function FormFieldPreview({ field }) {
  const generatedId = useId();
  const inputId = `${generatedId}-${field.name || "field"}`;

  const label = field.label || "Untitled Field";
  const options = (field.options || []).filter(
    (option) => typeof option === "string" && option.trim()
  );

  const inputClass = "ef-input w-full";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[var(--ef-text-primary)]";

  const renderInput = () => {
    switch (field.type) {
      case "textarea":
        return (
          <textarea
            id={inputId}
            placeholder={field.placeholder || ""}
            rows={4}
            disabled
            className={`${inputClass} resize-none`}
          />
        );

      case "select":
        return (
          <select
            id={inputId}
            disabled
            className={inputClass}
            defaultValue=""
          >
            <option value="">
              {field.placeholder || "Select an option"}
            </option>

            {options.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "radio":
        return (
          <div className="space-y-3">
            {options.length > 0 ? (
              options.map((option, index) => (
                <label
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-3"
                >
                  <input
                    type="radio"
                    name={inputId}
                    value={option}
                    disabled
                    className="h-4 w-4 accent-[var(--ef-primary)]"
                  />

                  <span className="text-sm text-[var(--ef-text-secondary)]">
                    {option}
                  </span>
                </label>
              ))
            ) : (
              <p className="text-sm text-[var(--ef-text-muted)]">
                Add options to display radio buttons.
              </p>
            )}
          </div>
        );

      case "checkbox":
        return (
          <div className="space-y-3">
            {options.length > 0 ? (
              options.map((option, index) => (
                <label
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-3"
                >
                  <input
                    type="checkbox"
                    disabled
                    value={option}
                    className="h-4 w-4 accent-[var(--ef-primary)]"
                  />

                  <span className="text-sm text-[var(--ef-text-secondary)]">
                    {option}
                  </span>
                </label>
              ))
            ) : (
              <p className="text-sm text-[var(--ef-text-muted)]">
                Add options to display checkboxes.
              </p>
            )}
          </div>
        );

      case "email":
      case "phone":
      case "number":
      case "date":
      case "text":
      default:
        return (
          <input
            id={inputId}
            type={
              field.type === "phone"
                ? "tel"
                : field.type || "text"
            }
            placeholder={field.placeholder || ""}
            disabled
            className={inputClass}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className={labelClass}>
        {label}

        {field.required && (
          <span className="ml-1 text-[var(--ef-danger)]">
            *
          </span>
        )}
      </label>

      {renderInput()}

      {field.type === "checkbox" && field.required && (
        <p className="text-xs text-[var(--ef-text-muted)]">
          Select at least one option.
        </p>
      )}
    </div>
  );
}

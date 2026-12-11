
import { ClipboardList, Check } from "lucide-react";

const DynamicRegistrationForm = ({
  fields = [],
  answers = {},
  onChange,
  disabled = false,
}) => {
  const handleChange = (fieldName, value) => {
    if (disabled) return;

    onChange?.({
      ...answers,
      [fieldName]: value,
    });
  };

  const inputClass =
    "ef-input w-full rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[var(--ef-primary)]/20";

  const renderField = (field) => {
    const commonProps = {
      id: field.name,
      name: field.name,
      disabled,
      required: field.required,
      placeholder: field.placeholder || "",
      className: inputClass,
    };

    switch (field.type) {
      case "text":
      case "email":
      case "phone":
      case "number":
      case "date":
        return (
          <input
            {...commonProps}
            type={
              field.type === "phone"
                ? "tel"
                : field.type
            }
            value={answers[field.name] ?? ""}
            onChange={(event) =>
              handleChange(field.name, event.target.value)
            }
          />
        );

      case "textarea":
        return (
          <textarea
            {...commonProps}
            rows={4}
            value={answers[field.name] ?? ""}
            onChange={(event) =>
              handleChange(field.name, event.target.value)
            }
            className={`${inputClass} min-h-28 resize-y`}
          />
        );

      case "select":
        return (
          <select
            {...commonProps}
            value={answers[field.name] ?? ""}
            onChange={(event) =>
              handleChange(field.name, event.target.value)
            }
          >
            <option value="">Select an option</option>

            {(field.options || []).map((option, index) => (
              <option
                key={`${field.name}-${index}`}
                value={option}
              >
                {option}
              </option>
            ))}
          </select>
        );

      case "radio":
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            {(field.options || []).map((option, index) => {
              const selected = answers[field.name] === option;

              return (
                <label
                  key={`${field.name}-${index}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    selected
                      ? "border-[var(--ef-primary)] bg-[var(--ef-primary-light)]"
                      : "border-[var(--ef-border)] bg-[var(--ef-surface)] hover:border-[var(--ef-primary)]/50"
                  } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={option}
                    checked={selected}
                    disabled={disabled}
                    required={field.required && index === 0}
                    onChange={() =>
                      handleChange(field.name, option)
                    }
                    className="h-4 w-4 accent-[var(--ef-primary)]"
                  />

                  <span className="text-sm font-medium text-[var(--ef-text-primary)]">
                    {option}
                  </span>

                  {selected && (
                    <Check
                      size={16}
                      className="ml-auto text-[var(--ef-primary)]"
                    />
                  )}
                </label>
              );
            })}
          </div>
        );

      case "checkbox": {
        const options = field.options || [];

        // Multiple-choice checkbox field
        if (options.length > 0) {
          const selectedValues = Array.isArray(answers[field.name])
            ? answers[field.name]
            : [];

          const toggleOption = (option, checked) => {
            const updatedValues = checked
              ? [...selectedValues, option]
              : selectedValues.filter((value) => value !== option);

            handleChange(field.name, updatedValues);
          };

          return (
            <div className="grid gap-3 sm:grid-cols-2">
              {options.map((option, index) => (
                <label
                  key={`${field.name}-${index}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    selectedValues.includes(option)
                      ? "border-[var(--ef-primary)] bg-[var(--ef-primary-light)]"
                      : "border-[var(--ef-border)] bg-[var(--ef-surface)] hover:border-[var(--ef-primary)]/50"
                  } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option)}
                    disabled={disabled}
                    onChange={(event) =>
                      toggleOption(option, event.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--ef-primary)]"
                  />

                  <span className="text-sm font-medium text-[var(--ef-text-primary)]">
                    {option}
                  </span>
                </label>
              ))}
            </div>
          );
        }

        // Single checkbox field
        return (
          <label
            htmlFor={field.name}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--ef-border)] bg-[var(--ef-surface)] p-4 transition hover:border-[var(--ef-primary)]/50"
          >
            <input
              id={field.name}
              name={field.name}
              type="checkbox"
              checked={Boolean(answers[field.name])}
              disabled={disabled}
              required={field.required}
              onChange={(event) =>
                handleChange(field.name, event.target.checked)
              }
              className="h-4 w-4 accent-[var(--ef-primary)]"
            />

            <span className="text-sm font-medium text-[var(--ef-text-primary)]">
              {field.placeholder || field.label}
            </span>
          </label>
        );
      }

      default:
        return (
          <p className="text-sm text-[var(--ef-danger)]">
            Unsupported field type: {field.type}
          </p>
        );
    }
  };

  const sortedFields = [...fields].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  return (
    <section className="ef-card overflow-hidden rounded-2xl">
      {/* Section header */}
      <div className="border-b border-[var(--ef-border)] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ef-primary-light)] text-[var(--ef-primary)]">
            <ClipboardList size={21} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ef-primary)]">
              Attendee Information
            </p>

            <h2 className="mt-1 text-xl font-bold text-[var(--ef-text-primary)] sm:text-2xl">
              Registration Details
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--ef-text-muted)]">
              Please provide the following information to complete your
              registration.
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic fields */}
      <div className="space-y-6 p-5 sm:p-7">
        {sortedFields.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--ef-border)] p-6 text-center">
            <p className="text-sm text-[var(--ef-text-muted)]">
              No registration fields are available.
            </p>
          </div>
        ) : (
          sortedFields.map((field) => (
            <div key={field.name} className="space-y-2.5">
              {field.type !== "checkbox" && (
                <label
                  htmlFor={field.name}
                  className="block text-sm font-semibold text-[var(--ef-text-primary)]"
                >
                  {field.label}

                  {field.required && (
                    <span className="ml-1 text-[var(--ef-danger)]">
                      *
                    </span>
                  )}
                </label>
              )}

              {renderField(field)}
            </div>
          ))
        )}

        <div className="border-t border-[var(--ef-border)] pt-4">
          <p className="text-xs text-[var(--ef-text-muted)]">
            Fields marked with{" "}
            <span className="font-semibold text-[var(--ef-danger)]">*</span>{" "}
            are required.
          </p>
        </div>
      </div>
    </section>
  );
};

export default DynamicRegistrationForm;

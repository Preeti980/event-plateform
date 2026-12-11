
export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  required = false,
  minLength,
  maxLength,
  pattern,
  autoComplete,
  icon: Icon,
  helperText,
  disabled = false,
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-[13px] font-semibold text-[var(--ef-text-primary)]"
      >
        {label}
        {required && (
          <span className="ml-1 text-primary">*</span>
        )}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
          />
        )}

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          pattern={pattern}
          autoComplete={autoComplete}
          disabled={disabled}
          className={`ef-input h-12 w-full rounded-xl px-4 text-sm ${
            Icon ? "pl-10" : ""
          } disabled:cursor-not-allowed disabled:opacity-60`}
        />
      </div>

      {helperText && (
        <p className="text-xs text-[var(--ef-text-muted)]">
          {helperText}
        </p>
      )}
    </div>
  );
}

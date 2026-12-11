
import { useState } from "react";
import { Save, X, Ticket } from "lucide-react";

const initialFormData = {
  name: "",
  description: "",
  price: "",
  capacity: "",
  salesStart: "",
  salesEnd: "",
  status: "active",
};

const toDateTimeLocal = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const timezoneOffset = parsedDate.getTimezoneOffset() * 60000;

  return new Date(parsedDate.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 16);
};

// Initialize form values based on create/edit mode
const getInitialFormData = (category) => {
  if (!category) {
    return { ...initialFormData };
  }

  return {
    name: category.name || "",
    description: category.description || "",
    price: category.price ?? "",
    capacity: category.capacity ?? "",
    salesStart: toDateTimeLocal(category.salesStart),
    salesEnd: toDateTimeLocal(category.salesEnd),
    status: category.status || "active",
  };
};

const TicketCategoryForm = ({
  eventId,
  category = null,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const isEditing = Boolean(category);

  const [formData, setFormData] = useState(() =>
    getInitialFormData(category)
  );

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const description = formData.description.trim();
    const price = Number(formData.price);
    const capacity = Number(formData.capacity);

    // Validate ticket name
    if (!name) {
      setError("Please enter a ticket category name.");
      return;
    }

    if (name.length > 100) {
      setError("Ticket name cannot exceed 100 characters.");
      return;
    }

    // Validate price
    if (
      formData.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid ticket price.");
      return;
    }

    // Validate capacity
    if (
      formData.capacity === "" ||
      !Number.isInteger(capacity) ||
      capacity < 1
    ) {
      setError(
        "Capacity must be a whole number greater than zero."
      );
      return;
    }

    // Prevent capacity below already sold tickets
    if (
      isEditing &&
      category.soldCount != null &&
      capacity < Number(category.soldCount)
    ) {
      setError(
        `Capacity cannot be less than tickets already sold (${category.soldCount}).`
      );
      return;
    }

    // Validate sales period
    if (
      formData.salesStart &&
      formData.salesEnd &&
      new Date(formData.salesEnd) <= new Date(formData.salesStart)
    ) {
      setError(
        "Sales end date must be later than sales start date."
      );
      return;
    }

    // Prepare API payload
    const payload = {
      name,
      description,
      price,
      capacity,
      salesStart: formData.salesStart
        ? new Date(formData.salesStart).toISOString()
        : null,
      salesEnd: formData.salesEnd
        ? new Date(formData.salesEnd).toISOString()
        : null,
    };

    if (isEditing) {
      payload.status = formData.status;
    } else {
      payload.eventId = eventId;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save ticket category. Please try again."
      );
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-light)]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[var(--text-primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Form Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
          <Ticket size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {isEditing
              ? "Edit Ticket Category"
              : "Create Ticket Category"}
          </h2>

          <p className="text-sm text-[var(--text-secondary)]">
            Configure ticket pricing, capacity and sales period.
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Ticket Name */}
      <div>
        <label htmlFor="name" className={labelClass}>
          Ticket Name *
        </label>

        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          maxLength={100}
          placeholder="e.g. General Admission"
          className={inputClass}
          required
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          placeholder="Describe what this ticket includes..."
          className={inputClass}
        />
      </div>

      {/* Price and Capacity */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className={labelClass}>
            Ticket Price (₹) *
          </label>

          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="0 for free"
            className={inputClass}
            required
          />

          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Enter 0 for free registration.
          </p>
        </div>

        <div>
          <label htmlFor="capacity" className={labelClass}>
            Total Capacity *
          </label>

          <input
            id="capacity"
            name="capacity"
            type="number"
            min="1"
            step="1"
            value={formData.capacity}
            onChange={handleChange}
            placeholder="e.g. 100"
            className={inputClass}
            required
          />
        </div>
      </div>

      {/* Sales Period */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="salesStart" className={labelClass}>
            Sales Start
          </label>

          <input
            id="salesStart"
            name="salesStart"
            type="datetime-local"
            value={formData.salesStart}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="salesEnd" className={labelClass}>
            Sales End
          </label>

          <input
            id="salesEnd"
            name="salesEnd"
            type="datetime-local"
            value={formData.salesEnd}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      {/* Status - Edit Mode Only */}
      {isEditing && (
        <div>
          <label htmlFor="status" className={labelClass}>
            Ticket Status
          </label>

          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <X size={16} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />

          {loading
            ? "Saving..."
            : isEditing
              ? "Update Category"
              : "Create Category"}
        </button>
      </div>
    </form>
  );
};

export default TicketCategoryForm;

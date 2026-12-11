
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Mail,
  Phone,
  LockKeyhole,
  FileText,
  Image,
  Sparkles,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import AuthLayout from "../../components/layout/AuthLayout";

function AuthField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  required = false,
  minLength,
  maxLength,
  autoComplete,
  pattern,
  icon: Icon,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-[13px] font-semibold text-[var(--ef-text-primary)]"
      >
        {label}
        {required && <span className="ml-1 text-primary">*</span>}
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
          autoComplete={autoComplete}
          pattern={pattern}
          className={`ef-input h-12 w-full rounded-xl px-4 text-sm ${
            Icon ? "pl-10" : ""
          }`}
        />
      </div>
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    organizationName: "",
    email: "",
    phone: "",
    password: "",
    description: "",
    logo: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        organizationName: formData.organizationName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      };

      if (formData.description.trim()) {
        payload.description = formData.description.trim();
      }

      if (formData.logo.trim()) {
        payload.logo = formData.logo.trim();
      }

      await register(payload);

      navigate("/login", {
        replace: true,
        state: {
          successMessage:
            "Organization registered successfully. Please log in.",
        },
      });
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors?.map((item) => item.msg).join(", ") ||
          err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Create your organization account">
      <div className="mx-auto w-full max-w-xl">

        {/* Heading */}
        <div className="mb-7">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
            <Building2 size={23} />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)]">
            Create your account
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[var(--ef-text-secondary)]">
            Register your organization and start building memorable events
            with EventFlow.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4 text-sm text-[var(--ef-danger)]"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Registration form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Organization details */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Sparkles size={15} className="text-primary" />
              <h3 className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--ef-text-muted)]">
                Organization Details
              </h3>
            </div>

            <div className="space-y-4">
              <AuthField
                label="Organization Name"
                name="organizationName"
                placeholder="Enter organization name"
                value={formData.organizationName}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={100}
                autoComplete="organization"
                icon={Building2}
              />

              <AuthField
                label="Email Address"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                icon={Mail}
              />

              <AuthField
                label="Phone Number"
                name="phone"
                type="tel"
                placeholder="9876543210"
                value={formData.phone}
                onChange={handleChange}
                required
                pattern="^\+?[0-9]{10,15}$"
                autoComplete="tel"
                icon={Phone}
              />

              <AuthField
                label="Password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                autoComplete="new-password"
                icon={LockKeyhole}
              />
            </div>
          </div>

          {/* Optional details */}
          <div className="border-t border-[var(--ef-border)] pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={15} className="text-primary" />
                <h3 className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--ef-text-muted)]">
                  Additional Information
                </h3>
              </div>

              <span className="rounded-md bg-[var(--ef-surface-muted)] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[var(--ef-text-muted)]">
                Optional
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-[13px] font-semibold text-[var(--ef-text-primary)]"
                >
                  Organization Description
                </label>

                <div className="relative">
                  <FileText
                    size={17}
                    className="absolute left-3.5 top-4 text-[var(--ef-text-muted)]"
                  />

                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    maxLength={500}
                    placeholder="Tell us about your organization..."
                    value={formData.description}
                    onChange={handleChange}
                    className="ef-input w-full resize-y rounded-xl px-4 py-3 pl-10 text-sm"
                  />
                </div>

                <p className="mt-1 text-right text-[10px] text-[var(--ef-text-muted)]">
                  {formData.description.length}/500 characters
                </p>
              </div>

              <AuthField
                label="Organization Logo URL"
                name="logo"
                type="url"
                placeholder="https://example.com/logo.png"
                value={formData.logo}
                onChange={handleChange}
                icon={Image}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="ef-btn ef-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Create Organization Account
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Login link */}
        <div className="mt-7 border-t border-[var(--ef-border)] pt-5">
          <p className="text-center text-sm text-[var(--ef-text-secondary)]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-primary transition hover:opacity-75"
            >
              Sign In
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-[10px] text-[var(--ef-text-muted)]">
          By creating an account, you can manage your organization's events
          through EventFlow.
        </p>
      </div>
    </AuthLayout>
  );
}

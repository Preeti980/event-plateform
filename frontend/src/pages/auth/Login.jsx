
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Building2,
} from "lucide-react";

import AuthLayout from "../../components/layout/AuthLayout";
import { useAuth } from "../../context/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.successMessage;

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
      await login(formData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Sign in to manage your events">
      <div className="mx-auto w-full max-w-xl">

        {/* Heading */}
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]">
            <Building2 size={23} />
          </div>

          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
            <Sparkles size={13} />
            Welcome to EventFlow
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[var(--ef-text-primary)]">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[var(--ef-text-secondary)]">
            Sign in to your organization account and continue managing
            your events.
          </p>
        </div>

        {/* Registration success message */}
        {successMessage && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--ef-success)]/20 bg-[var(--ef-success-bg)] p-4 text-sm text-[var(--ef-success)]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <p>{successMessage}</p>
          </div>
        )}

        {/* Login error */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--ef-danger)]/20 bg-[var(--ef-danger-bg)] p-4 text-sm text-[var(--ef-danger)]"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[13px] font-semibold text-[var(--ef-text-primary)]"
            >
              Email Address
              <span className="ml-1 text-primary">*</span>
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
              />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="ef-input h-12 w-full rounded-xl pl-11 pr-4 text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[13px] font-semibold text-[var(--ef-text-primary)]"
            >
              Password
              <span className="ml-1 text-primary">*</span>
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ef-text-muted)]"
              />

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                className="ef-input h-12 w-full rounded-xl pl-11 pr-4 text-sm"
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
                Signing In...
              </>
            ) : (
              <>
                Sign In to EventFlow
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Registration link */}
        <div className="mt-7 border-t border-[var(--ef-border)] pt-5">
          <p className="text-center text-sm text-[var(--ef-text-secondary)]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-primary transition hover:opacity-75"
            >
              Create Organization Account
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-[10px] text-[var(--ef-text-muted)]">
          Your organization workspace, all in one place.
        </p>
      </div>
    </AuthLayout>
  );
}


import { useState } from "react";
import { Menu, LogOut,  Building2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";
import Sidebar from "./Sidebar";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/events": "Events",
  "/landing-pages": "Landing Pages",
  "/tickets": "Ticket Categories",
  "/registrations": "Registrations",
};

function getPageTitle(pathname) {
  if (pageTitles[pathname]) {
    return pageTitles[pathname];
  }

  if (pathname.startsWith("/events/")) {
    return "Event Details";
  }

  return "Workspace";
}

function getInitials(name) {
  if (!name) return "OR";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const { organization, logout } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = getPageTitle(location.pathname);

  const organizationName =
    organization?.organizationName ||
    organization?.name ||
    "Organization";

  const organizationEmail = organization?.email || "";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main workspace */}
      <div className="min-h-screen lg:pl-[260px]">

        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e8dfd3] bg-surface/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

          {/* Left section */}
          <div className="flex min-w-0 items-center gap-3">

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#e8dfd3] bg-surface p-2 text-foreground shadow-sm transition hover:bg-surface-muted lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="hidden text-xs font-medium uppercase tracking-[0.16em] text-muted sm:block">
                EventFlow Workspace
              </p>

              <h1 className="truncate text-lg font-bold tracking-tight text-foreground sm:mt-0.5 sm:text-xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* Organization identity */}
            <div className="hidden items-center gap-3 rounded-xl border border-[#e8dfd3] bg-surface px-3 py-2 shadow-sm md:flex">

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-light text-sm font-bold text-primary">
                {getInitials(organizationName)}
              </div>

              <div className="max-w-40">
                <p className="truncate text-sm font-semibold text-foreground">
                  {organizationName}
                </p>

                <p className="truncate text-xs text-muted">
                  {organizationEmail || "Organization account"}
                </p>
              </div>

              <Building2 size={16} className="ml-1 text-muted" />
            </div>

            {/* Mobile organization avatar */}
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e8dfd3] bg-primary-light text-sm font-bold text-primary md:hidden"
              title={organizationName}
            >
              {getInitials(organizationName)}
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 items-center gap-2 rounded-xl border border-[#ead6ce] bg-[#fff5f1] px-3 text-sm font-semibold text-[#b65c43] transition hover:bg-[#fce8df]"
              aria-label="Logout"
            >
              <LogOut size={16} />

              <span className="hidden sm:inline">
                Logout
              </span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-72px)] p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

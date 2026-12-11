
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  PanelsTopLeft,
  Settings,
  X,
  Sparkles,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "Landing Pages", path: "/landing-pages", icon: PanelsTopLeft },
  { name: "Tickets", path: "/tickets", icon: Ticket },
  { name: "Registrations", path: "/registrations", icon: Users },
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[var(--ef-border)] bg-[var(--ef-sidebar)] transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[var(--ef-border)] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-[var(--ef-primary-foreground)] shadow-[var(--ef-shadow-sm)]">
              <Sparkles size={20} strokeWidth={2.2} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--ef-text-primary)]">
                EventFlow
              </h2>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ef-text-muted)]">
                Event workspace
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--ef-text-secondary)] transition hover:bg-[var(--ef-sidebar-hover)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ef-text-muted)]">
            Workspace
          </p>

          <div className="space-y-1.5">
            {navigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-primary-light text-primary shadow-[var(--ef-shadow-sm)]"
                      : "text-[var(--ef-text-secondary)] hover:bg-[var(--ef-sidebar-hover)] hover:text-[var(--ef-text-primary)]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-primary" />
                    )}

                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                        isActive
                          ? "bg-[var(--ef-surface)] text-primary shadow-[var(--ef-shadow-sm)]"
                          : "bg-transparent text-[var(--ef-text-muted)] group-hover:text-[var(--ef-text-primary)]"
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>

                    <span>{name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Bottom section */}
        <div className="shrink-0 border-t border-[var(--ef-border)] p-4">
          <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-[var(--ef-text-muted)] transition hover:bg-[var(--ef-sidebar-hover)]">
            <Settings size={18} />
            <span>Settings</span>
            <span className="ml-auto rounded-md bg-[var(--ef-surface-muted)] px-2 py-1 text-[9px] font-bold uppercase tracking-wider">
              Soon
            </span>
          </div>

          <p className="mt-4 px-3 text-[10px] text-[var(--ef-text-muted)]">
            EventFlow · Your event workspace
          </p>
        </div>
      </aside>
    </>
  );
}

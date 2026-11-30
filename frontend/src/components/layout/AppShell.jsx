import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { ArrowLeftRight, FileText, LayoutDashboard, LogOut, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/emerald/EmeraldPrimitives";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/connections", label: "Connections", icon: Wallet },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/reports", label: "Reports", icon: FileText },
];

export const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.full_name || user?.email || "U")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="min-h-screen bg-background text-foreground" data-testid="app-shell">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
          <Link to="/dashboard" className="shrink-0" aria-label="Financial Flow Pro Dashboard">
            <span className="sr-only" data-testid="brand-label">
              Financial Flow Pro
            </span>
            <span className="sr-only" data-testid="brand-title">
              Financial Flow Command Center
            </span>
            <BrandLogo variant="compact" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-xl border border-border bg-card p-1 md:flex"
            data-testid="main-navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  data-testid={`nav-link-${item.label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `ec-press inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-elevated hover:text-foreground"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* User Controls */}
          <div className="flex min-w-0 items-center gap-2" data-testid="user-menu">
            <ThemeToggle />

            <div className="hidden items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-1.5 sm:flex">
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-forest/70 text-xs font-semibold text-mint"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="min-w-0 leading-tight">
                <p
                  className="max-w-[140px] truncate text-xs font-semibold text-foreground"
                  data-testid="current-user-name"
                >
                  {user?.full_name || "Account"}
                </p>
                <p
                  className="max-w-[140px] truncate text-[11px] text-muted-foreground"
                  data-testid="current-user-email"
                >
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="logout-button"
              aria-label="Sign out"
              className="ec-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-elevated hover:text-foreground"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 pb-28 md:px-6 md:py-8 md:pb-12 lg:px-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation with Safe-Area Support */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-border bg-card/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={({ isActive }) =>
                `inline-flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? "bg-primary/15 text-primary dark:text-jade"
                    : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

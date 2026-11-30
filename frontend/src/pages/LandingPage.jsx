import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  Landmark,
  LineChart,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeroDashboardPreview } from "@/components/landing/HeroDashboardPreview";
import {
  StatusBadge,
  ThemeToggle,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

const capabilities = [
  {
    icon: LineChart,
    title: "Financial visibility",
    description:
      "Monitor total balances, income, expenses, and net cash flow from one focused command center with tabular precision.",
  },
  {
    icon: Landmark,
    title: "Account management",
    description:
      "Connect supported bank institutions through Plaid and track manual balances across Venmo, Cash App, Chime, and PayPal.",
  },
  {
    icon: Wallet,
    title: "Transaction intelligence",
    description:
      "Search and filter your complete ledger by provider, category, and date range, then export clean CSV statements in one click.",
  },
  {
    icon: FileText,
    title: "Detailed financial reporting",
    description:
      "Combine date and category filters with custom analysis prompts to generate downloadable PDF financial reports on demand.",
  },
  {
    icon: Sparkles,
    title: "Personal & small-business insights",
    description:
      "Run weekly financial health reviews that compare week-over-week cash flow and surface three practical next actions.",
  },
];

const availableNow = [
  "Email, password, and Google sign-in",
  "Plaid bank linking and on-demand transaction sync",
  "Manual accounts and manual transaction entry",
  "Searchable, filterable ledger with CSV export",
  "Custom financial reports with PDF download",
  "Weekly Financial Health Score & advisor PDF export",
];

const upcomingRoadmap = [
  "Direct wallet API sync beyond Plaid institutions",
  "Inline editing and deletion of manual transactions",
  "Automated recurring bills and budget alerts",
  "Multi-entity workspaces for business teams",
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground" data-testid="landing-page">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Financial Flow Pro home">
            <BrandLogo variant="compact" className="sm:hidden" />
            <BrandLogo variant="primary" className="hidden sm:inline-flex" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#capabilities" className="transition-colors hover:text-foreground">
              Capabilities
            </a>
            <a href="#availability" className="transition-colors hover:text-foreground">
              What&apos;s Live
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link to="/dashboard" className={primaryButtonClass} data-testid="landing-open-dashboard-link">
                Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`${secondaryButtonClass} hidden sm:inline-flex`}
                  data-testid="landing-signin-nav-link"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?mode=register"
                  className={`${primaryButtonClass} whitespace-nowrap px-3.5 sm:px-5`}
                  data-testid="landing-get-started-nav-link"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="ec-hero-lighting relative border-b border-border/80">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 md:py-20 lg:px-8">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <StatusBadge tone="emerald" icon={BarChart3}>
                Emerald Capital Workspace
              </StatusBadge>

              <h1
                className="mt-5 text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
                data-testid="landing-hero-headline"
              >
                Take control of your financial flow.
              </h1>

              <p
                className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
                data-testid="landing-hero-subtext"
              >
                Understand where your money comes from, where it goes, and what comes next.
              </p>

              <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className={`${primaryButtonClass} px-7 py-3 text-base`}
                    data-testid="landing-hero-dashboard-cta"
                  >
                    Open Command Center
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login?mode=register"
                      className={`${primaryButtonClass} px-7 py-3 text-base`}
                      data-testid="landing-hero-get-started"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/login"
                      className={`${secondaryButtonClass} px-7 py-3 text-base`}
                      data-testid="landing-hero-sign-in"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>

            <HeroDashboardPreview />
          </div>
        </section>

        {/* Core Capabilities */}
        <section id="capabilities" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Core Capabilities
            </p>
            <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for clear, daily financial decisions.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Every screen in Financial Flow Pro is designed to surface real balances, cash movement, and actionable reporting without noise.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.title}
                  className="flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/25 bg-forest/60 text-primary dark:text-jade">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {cap.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Honest Feature Status: Available Now vs Upcoming */}
        <section
          id="availability"
          className="border-y border-border/80 bg-card/50"
          data-testid="landing-availability-section"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Transparent Scope
              </p>
              <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                What works today and what is next.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                We distinguish operational features from upcoming integrations so you know exactly what your workspace supports right now.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <article className="rounded-xl border border-primary/30 bg-card p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-foreground">Available Now</h3>
                  <StatusBadge tone="positive" icon={CheckCircle2}>
                    Operational
                  </StatusBadge>
                </div>
                <ul className="mt-5 flex flex-col gap-3">
                  {availableNow.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-jade"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-foreground">Upcoming Integrations</h3>
                  <StatusBadge tone="neutral" icon={Clock}>
                    Planned
                  </StatusBadge>
                </div>
                <ul className="mt-5 flex flex-col gap-3">
                  {upcomingRoadmap.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-forest/65 via-card to-card p-8 text-center sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary dark:text-jade">
              Clarity. Control. Confidence.
            </p>
            <h2 className="mt-3 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Start organizing your financial flow today.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Create your account to link institutions, record manual balances, and export structured PDF reports whenever you need them.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                to={isAuthenticated ? "/dashboard" : "/login?mode=register"}
                className={`${primaryButtonClass} px-7 py-3 text-base`}
                data-testid="landing-footer-cta"
              >
                {isAuthenticated ? "Open Command Center" : "Get Started"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className={`${secondaryButtonClass} px-7 py-3 text-base`}>
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Branded Footer */}
      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BrandLogo variant="primary" showTagline />
          <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
            <a href="#capabilities" className="transition-colors hover:text-foreground">
              Capabilities
            </a>
            <a href="#availability" className="transition-colors hover:text-foreground">
              What&apos;s Live
            </a>
            <Link to="/login" className="transition-colors hover:text-foreground">
              Sign In
            </Link>
            <Link to="/login?mode=register" className="transition-colors hover:text-foreground">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

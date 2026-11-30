import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  Minus,
  Moon,
  Sun,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      data-testid="theme-toggle-button"
      className={cn(
        "ec-press inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-elevated hover:text-foreground",
        className,
      )}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

export function PageHeader({ eyebrow, title, description, actions, testIdPrefix }) {
  return (
    <section
      className="ec-fade-up flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between"
      data-testid={testIdPrefix ? `${testIdPrefix}-header-card` : undefined}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p
            className="text-xs font-semibold uppercase tracking-[0.18em] text-primary"
            data-testid={testIdPrefix ? `${testIdPrefix}-header-label` : undefined}
          >
            {eyebrow}
          </p>
        )}
        <h1
          className="mt-1.5 text-balance text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          data-testid={testIdPrefix ? `${testIdPrefix}-header-title` : undefined}
        >
          {title}
        </h1>
        {description && (
          <p
            className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground"
            data-testid={testIdPrefix ? `${testIdPrefix}-header-subtext` : undefined}
          >
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </section>
  );
}

export function StatusBadge({ tone = "neutral", icon: CustomIcon, children, className, ...props }) {
  const toneStyles = {
    positive: "border-primary/30 bg-primary/15 text-primary dark:text-jade",
    negative: "border-destructive/30 bg-destructive/15 text-destructive",
    warning: "border-warning/30 bg-warning/15 text-warning",
    emerald: "border-primary/35 bg-forest/70 text-mint",
    readonly: "border-border bg-elevated text-muted-foreground",
    neutral: "border-border bg-muted text-muted-foreground",
  };

  const DefaultIcon =
    tone === "positive"
      ? CheckCircle2
      : tone === "negative"
        ? ArrowDownRight
        : tone === "warning"
          ? AlertTriangle
          : tone === "readonly"
            ? Lock
            : null;

  const Icon = CustomIcon || DefaultIcon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
        toneStyles[tone] || toneStyles.neutral,
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function MetricCard({
  label,
  value,
  sublabel,
  tone = "neutral",
  badgeLabel,
  emphasis = false,
  testIdKey,
  className,
}) {
  const directionIcon =
    tone === "positive" ? (
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    ) : tone === "negative" ? (
      <ArrowDownRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    ) : (
      <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    );

  const valueColor =
    tone === "positive"
      ? "text-primary dark:text-jade"
      : tone === "negative"
        ? "text-destructive"
        : "text-foreground";

  const pillColor =
    tone === "positive"
      ? "bg-primary/15 text-primary dark:text-jade border-primary/25"
      : tone === "negative"
        ? "bg-destructive/15 text-destructive border-destructive/25"
        : "bg-elevated text-muted-foreground border-border";

  return (
    <article
      className={cn(
        "ec-fade-up flex flex-col justify-between rounded-xl border p-4 md:p-5",
        emphasis
          ? "border-primary/35 bg-gradient-to-br from-primary/10 via-card to-card dark:from-forest/55"
          : "border-border bg-card",
        className,
      )}
      data-testid={testIdKey ? `dashboard-metric-card-${testIdKey}` : undefined}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
          data-testid={testIdKey ? `dashboard-metric-label-${testIdKey}` : undefined}
        >
          {label}
        </p>
        {badgeLabel && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
              pillColor,
            )}
          >
            {directionIcon}
            <span>{badgeLabel}</span>
          </span>
        )}
      </div>

      <p
        className={cn(
          "tabular-money mt-3 break-words text-2xl font-bold tracking-tight md:text-3xl",
          valueColor,
        )}
        data-testid={testIdKey ? `dashboard-metric-value-${testIdKey}` : undefined}
      >
        {value}
      </p>

      {sublabel && <p className="mt-2 text-xs text-muted-foreground">{sublabel}</p>}
    </article>
  );
}

export function EmptyState({ icon: Icon, title, description, action, testId }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-elevated/40 px-6 py-10 text-center"
      data-testid={testId}
    >
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PanelSkeleton({ rows = 3, className }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-busy="true">
      <div className="h-4 w-32 animate-pulse rounded bg-elevated" />
      <div className="mt-4 flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-elevated/80" />
        ))}
      </div>
    </div>
  );
}

export function ProviderGlyph({ provider, className }) {
  const key = String(provider || "").toLowerCase();
  const Icon =
    key === "bank"
      ? Landmark
      : key === "chime"
        ? Building2
        : key === "paypal"
          ? CreditCard
          : Wallet;

  const badgeTone =
    key === "bank"
      ? "bg-forest/70 text-mint border-primary/30"
      : key === "chime"
        ? "bg-primary/15 text-primary dark:text-jade border-primary/25"
        : key === "venmo"
          ? "bg-elevated text-foreground border-border"
          : key === "cashapp"
            ? "bg-primary/15 text-primary dark:text-jade border-primary/25"
            : "bg-elevated text-foreground border-border";

  return (
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
        badgeTone,
        className,
      )}
      aria-hidden="true"
    >
      <Icon className="h-5 w-5" />
    </div>
  );
}

export const fieldInputClass =
  "min-h-[44px] w-full rounded-lg border border-input bg-elevated/60 px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50";

export const primaryButtonClass =
  "ec-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-55";

export const secondaryButtonClass =
  "ec-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-55";

export const ghostDangerButtonClass =
  "ec-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-55";

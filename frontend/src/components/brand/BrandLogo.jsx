import { useId } from "react";
import { cn } from "@/lib/utils";

export function BrandSymbol({
  size = 36,
  monochrome = false,
  className,
  title = "Financial Flow Pro",
}) {
  const uid = useId().replace(/:/g, "");
  const bgId = `ec-bg-${uid}`;
  const topId = `ec-top-${uid}`;
  const midId = `ec-mid-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title}
    >
      {!monochrome && (
        <defs>
          <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#123B2B" />
            <stop offset="100%" stopColor="#080D0B" />
          </linearGradient>
          <linearGradient id={topId} x1="16" y1="30" x2="50" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#4ADE80" />
          </linearGradient>
          <linearGradient id={midId} x1="16" y1="46" x2="44" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
      )}

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill={monochrome ? "none" : `url(#${bgId})`}
        stroke={monochrome ? "currentColor" : "#263A30"}
        strokeWidth={monochrome ? "2.5" : "2"}
      />
      <path
        d="M18 49V26.5C18 22.3579 21.3579 19 25.5 19H40.5L47.5 14.5L44.2 25.2H26.5C25.1193 25.2 24 26.3193 24 27.7V49H18Z"
        fill={monochrome ? "currentColor" : `url(#${topId})`}
      />
      <path
        d="M27.5 34.5C27.5 32.8431 28.8431 31.5 30.5 31.5H42.5L39.6 37.5H30.5C28.8431 37.5 27.5 36.1569 27.5 34.5Z"
        fill={monochrome ? "currentColor" : `url(#${midId})`}
      />
      <circle cx="46.2" cy="15.8" r="2.6" fill={monochrome ? "currentColor" : "#D1FAE5"} />
    </svg>
  );
}

export function BrandLogo({
  variant = "primary",
  tone = "auto",
  showTagline = false,
  className,
}) {
  const isMonochrome = variant === "monochrome";
  const isSymbol = variant === "symbol";
  const isCompact = variant === "compact";

  const textClass =
    tone === "dark"
      ? "text-[#F4F8F5]"
      : tone === "light"
        ? "text-[#080D0B]"
        : "text-foreground";

  const mutedClass =
    tone === "dark"
      ? "text-[#9CAFA5]"
      : tone === "light"
        ? "text-[#486055]"
        : "text-muted-foreground";

  const proBadgeClass = isMonochrome
    ? "border border-current text-current"
    : tone === "light"
      ? "bg-[#123B2B] text-[#D1FAE5]"
      : "bg-forest text-mint border border-primary/30";

  if (isSymbol) {
    return <BrandSymbol size={40} monochrome={false} className={className} />;
  }

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <BrandSymbol
        size={isCompact ? 32 : 38}
        monochrome={isMonochrome}
      />
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "whitespace-nowrap font-bold tracking-tight",
              isCompact ? "text-sm sm:text-base" : "text-lg",
              textClass,
            )}
          >
            Financial Flow
          </span>
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]",
              proBadgeClass,
            )}
          >
            Pro
          </span>
        </div>
        {showTagline && !isCompact && (
          <span className={cn("mt-1 text-[10px] font-medium uppercase tracking-[0.16em]", mutedClass)}>
            Clarity. Control. Confidence.
          </span>
        )}
      </div>
    </div>
  );
}

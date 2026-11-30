export function formatCurrency(value, options = {}) {
  const { showSign = false, compact = false } = options;
  const numeric = Number(value ?? 0);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const absFormatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: compact ? 1 : 2,
    notation: compact ? "compact" : "standard",
  }).format(Math.abs(safe));

  if (safe < 0) return `-${absFormatted}`;
  if (showSign && safe > 0) return `+${absFormatted}`;
  return absFormatted;
}

export function formatSignedTransaction(amount, direction) {
  const numeric = Math.abs(Number(amount ?? 0));
  const formatted = formatCurrency(numeric);
  return direction === "income" ? `+${formatted}` : `-${formatted}`;
}

export function formatProviderName(provider) {
  const map = {
    venmo: "Venmo",
    cashapp: "Cash App",
    chime: "Chime",
    paypal: "PayPal",
    bank: "Bank",
  };
  return map[String(provider || "").toLowerCase()] || provider || "Account";
}

export function formatShortDate(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString.length === 10 ? `${dateString}T00:00:00` : dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || typeof monthKey !== "string") return "";
  const [year, month] = monthKey.split("-");
  if (!year || !month) return monthKey;
  const parsed = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(parsed.getTime())) return monthKey;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" }).format(parsed);
}

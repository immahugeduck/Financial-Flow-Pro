import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/format";

const ILLUSTRATIVE_SERIES = {
  "3M": [
    { month: "Sep", income: 8420, expenses: 5110 },
    { month: "Oct", income: 8950, expenses: 5340 },
    { month: "Nov", income: 9480, expenses: 5190 },
  ],
  "6M": [
    { month: "Jun", income: 7650, expenses: 5280 },
    { month: "Jul", income: 7940, expenses: 5010 },
    { month: "Aug", income: 8180, expenses: 5490 },
    { month: "Sep", income: 8420, expenses: 5110 },
    { month: "Oct", income: 8950, expenses: 5340 },
    { month: "Nov", income: 9480, expenses: 5190 },
  ],
  YTD: [
    { month: "Q1", income: 22100, expenses: 15800 },
    { month: "Q2", income: 23850, expenses: 16120 },
    { month: "Q3", income: 24540, expenses: 15610 },
    { month: "Q4", income: 27120, expenses: 15940 },
  ],
};

const ILLUSTRATIVE_TOTALS = {
  "3M": { balance: 42860.4, income: 26850, expenses: 15640, net: 11210 },
  "6M": { balance: 42860.4, income: 50620, expenses: 31420, net: 19200 },
  YTD: { balance: 42860.4, income: 97610, expenses: 63470, net: 34140 },
};

const ILLUSTRATIVE_ACTIVITY = [
  { id: "sample-1", title: "Client Retainer Deposit", meta: "Bank · Consulting", amount: 4200, direction: "income" },
  { id: "sample-2", title: "Cloud Infrastructure", meta: "Bank · Operations", amount: 312.4, direction: "expense" },
  { id: "sample-3", title: "Quarterly Tax Reserve", meta: "Chime · Savings", amount: 1250, direction: "income" },
];

export function HeroDashboardPreview() {
  const [range, setRange] = useState("6M");
  const series = ILLUSTRATIVE_SERIES[range];
  const totals = ILLUSTRATIVE_TOTALS[range];

  return (
    <div
      className="ec-fade-up rounded-2xl border border-border bg-card shadow-2xl shadow-black/30"
      data-testid="landing-dashboard-preview"
    >
      {/* Window header with clear illustrative disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span className="whitespace-nowrap text-xs font-semibold tracking-wide text-foreground">
            Command Center Preview
          </span>
          <span className="whitespace-nowrap rounded-full border border-border bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            Illustrative sample data
          </span>
        </div>

        <div
          className="inline-flex rounded-lg border border-border bg-elevated p-0.5"
          role="group"
          aria-label="Preview timeframe"
        >
          {["3M", "6M", "YTD"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                range === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5">
        <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 dark:bg-forest/45">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Total Balance
          </p>
          <p className="tabular-money mt-1.5 text-lg font-bold text-foreground sm:text-xl">
            {formatCurrency(totals.balance)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-elevated/60 p-3">
          <div className="flex items-center justify-between gap-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Income
            </p>
            <ArrowUpRight className="h-3.5 w-3.5 text-primary dark:text-jade" aria-hidden="true" />
          </div>
          <p className="tabular-money mt-1.5 text-lg font-bold text-primary dark:text-jade sm:text-xl">
            {formatCurrency(totals.income)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-elevated/60 p-3">
          <div className="flex items-center justify-between gap-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Expenses
            </p>
            <ArrowDownRight className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
          </div>
          <p className="tabular-money mt-1.5 text-lg font-bold text-destructive sm:text-xl">
            {formatCurrency(totals.expenses)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-elevated/60 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Net Flow
          </p>
          <p className="tabular-money mt-1.5 text-lg font-bold text-foreground sm:text-xl">
            +{formatCurrency(totals.net)}
          </p>
        </div>
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 gap-4 px-4 pb-5 sm:px-5 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-elevated/40 p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Cash Flow Trajectory</p>
              <p className="text-[11px] text-muted-foreground">Income vs. expenses ({range})</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                Expenses
              </span>
            </div>
          </div>

          <div className="mt-3 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="previewIncomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="previewExpenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F87171" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#F87171" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                  formatter={(val) => formatCurrency(val)}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#previewIncomeFill)"
                  animationDuration={600}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#F87171"
                  strokeWidth={2}
                  fill="url(#previewExpenseFill)"
                  animationDuration={600}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border bg-elevated/40 p-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">Sample Activity</p>
              <Sparkles className="h-3.5 w-3.5 text-primary dark:text-jade" aria-hidden="true" />
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {ILLUSTRATIVE_ACTIVITY.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-card/80 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{item.meta}</p>
                  </div>
                  <span
                    className={`tabular-money shrink-0 text-xs font-semibold ${
                      item.direction === "income"
                        ? "text-primary dark:text-jade"
                        : "text-destructive"
                    }`}
                  >
                    {item.direction === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Your workspace starts clean and populates only from your real linked or manual accounts.
          </p>
        </div>
      </div>
    </div>
  );
}

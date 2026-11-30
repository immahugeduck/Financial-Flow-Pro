import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Landmark,
  Plus,
  RefreshCw,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  formatCurrency,
  formatMonthLabel,
  formatProviderName,
  formatShortDate,
  formatSignedTransaction,
} from "@/lib/format";
import { WeeklyAdvisorCard } from "@/components/dashboard/WeeklyAdvisorCard";
import {
  EmptyState,
  MetricCard,
  PageHeader,
  PanelSkeleton,
  ProviderGlyph,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [providers, setProviders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    Promise.all([api.get("/dashboard/summary"), api.get("/connections/providers").catch(() => ({ data: { providers: [] } }))])
      .then(([summaryRes, providersRes]) => {
        if (!active) return;
        setSummary(summaryRes.data);
        setProviders(providersRes.data?.providers || []);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        toast.error("Failed to load dashboard");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const chartData = useMemo(
    () =>
      (summary?.monthly_cashflow || []).map((point) => ({
        ...point,
        label: formatMonthLabel(point.month),
      })),
    [summary],
  );

  const connectedProviders = useMemo(
    () =>
      providers
        .filter((item) => Number(item.account_count || 0) > 0 || Number(item.total_balance || 0) !== 0)
        .sort((a, b) => Number(b.total_balance || 0) - Number(a.total_balance || 0)),
    [providers],
  );

  const distributionTotal = useMemo(
    () =>
      connectedProviders.reduce((sum, item) => sum + Math.abs(Number(item.total_balance || 0)), 0),
    [connectedProviders],
  );

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading financial overview">
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
          <PanelSkeleton rows={2} />
          <PanelSkeleton rows={2} />
          <PanelSkeleton rows={2} />
          <PanelSkeleton rows={2} />
        </div>
        <PanelSkeleton rows={4} />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <PanelSkeleton rows={5} className="xl:col-span-2" />
          <PanelSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-2xl border border-destructive/35 bg-card p-8 text-center"
      >
        <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-semibold text-foreground">Unable to load your finances</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Check your connection and try refreshing your financial command center.
        </p>
        <button
          type="button"
          className={`${primaryButtonClass} mt-5`}
          onClick={() => setAttempt((n) => n + 1)}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const metrics = summary?.metrics || {};
  const totalBalance = Number(metrics.total_balance || 0);
  const income = Number(metrics.income || 0);
  const expenses = Number(metrics.expenses || 0);
  const net = Number(metrics.net || 0);
  const accountCount = Number(metrics.account_count || 0);
  const transactionCount = Number(metrics.transaction_count || 0);

  return (
    <div className="flex flex-col gap-6 md:gap-8" data-testid="dashboard-page">
      <PageHeader
        eyebrow="Financial Command Center"
        title="Overview of your capital and cash flow"
        description="Real-time totals calculated directly from your linked institutions and manual entries."
        testIdPrefix="dashboard-overview"
        actions={
          <>
            <Link to="/transactions" className={secondaryButtonClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Entry</span>
            </Link>
            <Link to="/reports" className={primaryButtonClass} data-testid="dashboard-go-to-reports-link">
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Build Report</span>
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4"
        data-testid="dashboard-metric-grid"
      >
        <MetricCard
          label="Total Balance"
          value={formatCurrency(totalBalance)}
          sublabel={`${accountCount} ${accountCount === 1 ? "account" : "accounts"} tracked`}
          tone={totalBalance < 0 ? "negative" : "neutral"}
          badgeLabel={totalBalance >= 0 ? "Active" : "Deficit"}
          emphasis
          testIdKey="total_balance"
        />
        <MetricCard
          label="Income"
          value={formatCurrency(income)}
          sublabel="Total recorded inflows"
          tone="positive"
          badgeLabel="Inflow"
          testIdKey="income"
        />
        <MetricCard
          label="Expenses"
          value={formatCurrency(expenses)}
          sublabel="Total recorded outflows"
          tone="negative"
          badgeLabel="Outflow"
          testIdKey="expenses"
        />
        <MetricCard
          label="Net Cash Flow"
          value={formatCurrency(net, { showSign: true })}
          sublabel={`${transactionCount} ${transactionCount === 1 ? "transaction" : "transactions"} analyzed`}
          tone={net > 0 ? "positive" : net < 0 ? "negative" : "neutral"}
          badgeLabel={net > 0 ? "Surplus" : net < 0 ? "Deficit" : "Balanced"}
          testIdKey="net"
        />
      </section>

      {/* Cash Flow Area Chart + Account Distribution */}
      <section
        className="grid grid-cols-1 gap-6 xl:grid-cols-3"
        data-testid="dashboard-chart-and-transactions-section"
      >
        <article
          className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5 md:p-6 xl:col-span-2"
          data-testid="dashboard-cashflow-chart-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground" data-testid="dashboard-cashflow-title">
                Monthly Cash Flow
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Income and expense comparison across recent months
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-destructive" aria-hidden="true" />
                Expenses
              </span>
            </div>
          </div>

          <div className="mt-6 min-h-[260px] w-full" data-testid="dashboard-cashflow-chart">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height={270} minWidth={0}>
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cmdIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="cmdExpenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 6" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCurrency(v, { compact: true })}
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
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2.5}
                    fill="url(#cmdIncomeFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    fill="url(#cmdExpenseFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon={Wallet}
                title="No cash flow history yet"
                description="Add manual transactions or link an account via Plaid to see your monthly cash flow trajectory."
                action={
                  <Link to="/transactions" className={primaryButtonClass}>
                    Add First Transaction
                  </Link>
                }
              />
            )}
          </div>
        </article>

        {/* Account Distribution */}
        <article
          className="flex flex-col rounded-2xl border border-border bg-card p-5 md:p-6"
          data-testid="dashboard-account-distribution-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Account Distribution</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Balance share by provider</p>
            </div>
            <Link
              to="/connections"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 flex flex-1 flex-col gap-4">
            {connectedProviders.length ? (
              connectedProviders.map((item) => {
                const balance = Number(item.total_balance || 0);
                const pct =
                  distributionTotal > 0
                    ? Math.round((Math.abs(balance) / distributionTotal) * 100)
                    : 0;
                return (
                  <div key={item.provider} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProviderGlyph provider={item.provider} className="h-8 w-8" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {formatProviderName(item.provider)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.account_count} {item.account_count === 1 ? "account" : "accounts"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="tabular-money text-sm font-semibold text-foreground">
                          {formatCurrency(balance)}
                        </p>
                        <p className="tabular-money text-xs text-muted-foreground">{pct}%</p>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                icon={Landmark}
                title="No accounts connected"
                description="Link a bank with Plaid or record a manual balance to view your capital distribution."
                action={
                  <Link to="/connections" className={secondaryButtonClass}>
                    Connect Accounts
                  </Link>
                }
              />
            )}
          </div>
        </article>
      </section>

      {/* Weekly Financial Advisor */}
      <WeeklyAdvisorCard />

      {/* Recent Transactions */}
      <section
        className="rounded-2xl border border-border bg-card p-5 md:p-6"
        data-testid="dashboard-recent-transactions-card"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground" data-testid="dashboard-recent-transactions-title">
              Recent Financial Activity
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Latest recorded entries across all accounts
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            data-testid="dashboard-view-all-transactions-link"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 flex flex-col gap-2.5" data-testid="dashboard-recent-transactions-list">
          {(summary?.recent_transactions || []).map((tx) => {
            const isIncome = tx.direction === "income";
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated/40 px-4 py-3 transition-colors hover:bg-elevated/80"
                data-testid={`dashboard-recent-transaction-${tx.id}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      isIncome
                        ? "border-primary/30 bg-primary/15 text-primary dark:text-jade"
                        : "border-destructive/30 bg-destructive/15 text-destructive"
                    }`}
                    aria-hidden="true"
                  >
                    {isIncome ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-medium text-foreground"
                      data-testid={`dashboard-recent-transaction-desc-${tx.id}`}
                    >
                      {tx.description}
                    </p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      data-testid={`dashboard-recent-transaction-meta-${tx.id}`}
                    >
                      {formatProviderName(tx.provider)} · {tx.category} · {formatShortDate(tx.transaction_date)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`tabular-money text-sm font-semibold ${
                      isIncome ? "text-primary dark:text-jade" : "text-destructive"
                    }`}
                    data-testid={`dashboard-recent-transaction-amount-${tx.id}`}
                  >
                    {formatSignedTransaction(tx.amount, tx.direction)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {isIncome ? "Income" : "Expense"}
                  </p>
                </div>
              </div>
            );
          })}

          {!summary?.recent_transactions?.length && (
            <EmptyState
              icon={Wallet}
              title="No transactions recorded yet"
              description="Add a manual entry or sync a connected bank account to populate your activity feed."
              testId="dashboard-empty-transactions-text"
              action={
                <Link to="/transactions" className={primaryButtonClass}>
                  Go to Transactions
                </Link>
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  formatProviderName,
  formatShortDate,
  formatSignedTransaction,
} from "@/lib/format";
import {
  EmptyState,
  PageHeader,
  PanelSkeleton,
  StatusBadge,
  fieldInputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

const defaultFilters = {
  provider: "",
  category: "",
  direction: "",
  start_date: "",
  end_date: "",
  search: "",
};

const defaultForm = {
  provider: "venmo",
  account_id: "",
  amount: "",
  direction: "expense",
  category: "",
  description: "",
  transaction_date: new Date().toISOString().slice(0, 10),
};

export default function TransactionsPage() {
  const [filterInputs, setFilterInputs] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [formData, setFormData] = useState(defaultForm);
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("loading");
  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const formRef = useRef(null);

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(defaultForm);
  };

  const startEdit = (tx) => {
    if (tx.source !== "manual" || submitting) return;
    setEditingId(tx.id);
    setFormData({
      provider: tx.provider, account_id: tx.account_id || "", amount: String(tx.amount),
      direction: tx.direction, category: tx.category, description: tx.description,
      transaction_date: tx.transaction_date,
    });
    formRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    formRef.current?.querySelector("select")?.focus({ preventScroll: true });
  };

  const loadPageData = useCallback(async () => {
    setStatus("loading");
    try {
      const [transactionsResponse, accountsResponse] = await Promise.all([
        api.get("/transactions", { params: { ...appliedFilters, limit: 100, page } }),
        api.get("/connections/accounts"),
      ]);
      setTransactions(transactionsResponse.data.transactions || []);
      setAccounts(accountsResponse.data.accounts || []);
      setPages(Math.max(1, transactionsResponse.data.pagination?.pages || 1));
      setStatus("ready");
    } catch {
      setStatus("error");
      toast.error("Failed to load transactions");
    }
  }, [appliedFilters, page]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const submitTransaction = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = { ...formData, amount: Number(formData.amount), account_id: formData.account_id || null };
      if (editingId) await api.put(`/transactions/manual/${editingId}`, payload);
      else await api.post("/transactions/manual", payload);
      toast.success(editingId ? "Transaction updated" : "Transaction added");
      cancelEdit();
      await loadPageData();
    } catch (error) {
      toast.error(typeof error?.response?.data?.detail === "string" ? error.response.data.detail : "Unable to save transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTransaction = async (tx) => {
    if (submitting || tx.source !== "manual" || !window.confirm(`Delete "${tx.description}" ($${Number(tx.amount).toFixed(2)})? This cannot be undone.`)) return;
    setSubmitting(true);
    try {
      await api.delete(`/transactions/manual/${tx.id}`);
      if (editingId === tx.id) cancelEdit();
      toast.success("Transaction deleted");
      if (transactions.length === 1 && page > 1) setPage(n => n - 1);
      else await loadPageData();
    } catch {
      toast.error("Unable to delete transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const transactionActions = (tx) => tx.source === "manual" ? (
    <span className="mt-2 flex flex-wrap gap-2">
      <button type="button" disabled={submitting} onClick={() => startEdit(tx)} className={secondaryButtonClass} aria-label={`Edit ${tx.description}`}>Edit</button>
      <button type="button" disabled={submitting} onClick={() => deleteTransaction(tx)} className={`${secondaryButtonClass} text-destructive`} aria-label={`Delete ${tx.description}`}>Delete</button>
    </span>
  ) : null;

  const exportLedger = async () => {
    setExporting(true);
    try {
      const rows = [];
      let current = 1;
      let totalPages = 1;
      do {
        const { data } = await api.get("/transactions", {
          params: { ...appliedFilters, limit: 100, page: current },
        });
        rows.push(...data.transactions);
        totalPages = data.pagination.pages;
        current += 1;
      } while (current <= totalPages);
      const fields = [
        "transaction_date",
        "description",
        "provider",
        "category",
        "direction",
        "amount",
        "source",
      ];
      const cell = (value) => {
        let text = String(value ?? "");
        if (/^\s*[=+@-]/u.test(text.normalize("NFKC")) || /^[\t\r\n]/u.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
      };
      const csv = [
        fields.join(","),
        ...rows.map((tx) => fields.map((field) => cell(tx[field])).join(",")),
      ].join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "financial-flow-ledger.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("Unable to export ledger");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8" data-testid="transactions-page">
      <PageHeader
        eyebrow="Transaction Ledger"
        title="Track every inflow and expense"
        description="Combine synced bank transactions with manual entries for complete cash flow reporting. Synced entries remain read-only."
        testIdPrefix="transactions-header"
        actions={
          <button
            type="button"
            disabled={exporting || status !== "ready"}
            onClick={exportLedger}
            className={secondaryButtonClass}
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{exporting ? "Exporting…" : "Export CSV"}</span>
          </button>
        }
      />

      {/* Add Manual Transaction + Filter Ledger */}
      <section
        className="grid grid-cols-1 gap-6 xl:grid-cols-2"
        data-testid="transactions-layout-grid"
      >
        <form
          ref={formRef}
          className="rounded-2xl border border-border bg-card p-5 md:p-6"
          onSubmit={submitTransaction}
          data-testid="transaction-create-form"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-foreground" data-testid="transaction-create-title">
                {editingId ? "Edit Manual Transaction" : "Add Manual Transaction"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Record cash, wallet, or off-Plaid activity
              </p>
            </div>
            <StatusBadge tone="emerald">Manual</StatusBadge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="tx-provider" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Provider
              </label>
              <select
                id="tx-provider"
                value={formData.provider}
                className={fieldInputClass}
                data-testid="transaction-provider-select"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, provider: event.target.value }))
                }
              >
                <option value="venmo">Venmo</option>
                <option value="cashapp">Cash App</option>
                <option value="chime">Chime</option>
                <option value="paypal">PayPal</option>
                <option value="bank">Bank</option>
              </select>
            </div>

            <div>
              <label htmlFor="tx-account" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Account (optional)
              </label>
              <select
                id="tx-account"
                value={formData.account_id}
                className={fieldInputClass}
                data-testid="transaction-account-select"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, account_id: event.target.value }))
                }
              >
                <option value="">No specific account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.account_name} ({formatProviderName(account.provider)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tx-amount" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Amount (USD)
              </label>
              <input
                id="tx-amount"
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.amount}
                className={`${fieldInputClass} tabular-money`}
                data-testid="transaction-amount-input"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, amount: event.target.value }))
                }
              />
            </div>

            <div>
              <label htmlFor="tx-direction" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Direction
              </label>
              <select
                id="tx-direction"
                value={formData.direction}
                className={fieldInputClass}
                data-testid="transaction-direction-select"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, direction: event.target.value }))
                }
              >
                <option value="expense">Expense (Outflow)</option>
                <option value="income">Income (Inflow)</option>
              </select>
            </div>

            <div>
              <label htmlFor="tx-category" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Category
              </label>
              <input
                id="tx-category"
                required
                placeholder="e.g. Dining, Client Retainer"
                value={formData.category}
                className={fieldInputClass}
                data-testid="transaction-category-input"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, category: event.target.value }))
                }
              />
            </div>

            <div>
              <label htmlFor="tx-date" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Date
              </label>
              <input
                id="tx-date"
                required
                type="date"
                value={formData.transaction_date}
                className={fieldInputClass}
                data-testid="transaction-date-input"
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, transaction_date: event.target.value }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tx-description" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Description
              </label>
              <input
                id="tx-description"
                required
                placeholder="Merchant, client, or memo"
                className={fieldInputClass}
                data-testid="transaction-description-input"
                value={formData.description}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, description: event.target.value }))
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="transaction-submit-button"
            className={`${primaryButtonClass} mt-5 w-full`}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{submitting ? "Saving…" : editingId ? "Save Changes" : "Save Transaction"}</span>
          </button>
          {editingId && <button type="button" disabled={submitting} onClick={cancelEdit} className={`${secondaryButtonClass} mt-2 w-full`}>Cancel edit</button>}
        </form>

        {/* Filter Card */}
        <div
          className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 md:p-6"
          data-testid="transaction-filters-card"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground" data-testid="transaction-filters-title">
                  Filter Ledger
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Narrow entries by search, category, direction, or date window
                </p>
              </div>
              <Filter className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="filter-search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Search description
                </label>
                <input
                  id="filter-search"
                  placeholder="Keyword or merchant"
                  value={filterInputs.search}
                  data-testid="transaction-filter-search-input"
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, search: event.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="filter-category" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Category
                </label>
                <input
                  id="filter-category"
                  placeholder="Exact or partial category"
                  value={filterInputs.category}
                  data-testid="transaction-filter-category-input"
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, category: event.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="filter-provider" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Provider
                </label>
                <select
                  id="filter-provider"
                  value={filterInputs.provider}
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, provider: event.target.value }))
                  }
                >
                  <option value="">All providers</option>
                  <option value="venmo">Venmo</option>
                  <option value="cashapp">Cash App</option>
                  <option value="chime">Chime</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank">Bank</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-direction" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Direction
                </label>
                <select
                  id="filter-direction"
                  value={filterInputs.direction}
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, direction: event.target.value }))
                  }
                >
                  <option value="">All types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-start" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Start date
                </label>
                <input
                  id="filter-start"
                  type="date"
                  value={filterInputs.start_date}
                  data-testid="transaction-filter-start-date-input"
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, start_date: event.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="filter-end" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  End date
                </label>
                <input
                  id="filter-end"
                  type="date"
                  value={filterInputs.end_date}
                  data-testid="transaction-filter-end-date-input"
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFilterInputs((prev) => ({ ...prev, end_date: event.target.value }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              data-testid="transaction-apply-filters-button"
              className={primaryButtonClass}
              onClick={() => {
                setPage(1);
                setAppliedFilters(filterInputs);
              }}
            >
              Apply Filters
            </button>
            <button
              type="button"
              data-testid="transaction-reset-filters-button"
              className={secondaryButtonClass}
              onClick={() => {
                setPage(1);
                setFilterInputs(defaultFilters);
                setAppliedFilters(defaultFilters);
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </section>

      {/* Transaction Ledger (Mobile Cards + Desktop Table) */}
      <section
        className="rounded-2xl border border-border bg-card p-5 md:p-6"
        data-testid="transaction-table-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground" data-testid="transaction-table-title">
              Transaction Ledger
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Showing {transactions.length} {transactions.length === 1 ? "entry" : "entries"} on page {page}
            </p>
          </div>
        </div>

        {status === "loading" && (
          <div className="mt-4" role="status">
            <PanelSkeleton rows={5} className="border-0 p-0" />
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-destructive/35 bg-destructive/10 p-6 text-center"
          >
            <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
            <p className="text-sm text-foreground">Unable to load transactions.</p>
            <button type="button" onClick={loadPageData} className={secondaryButtonClass}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {status === "ready" && (
          <>
            {!transactions.length ? (
              <div className="mt-5">
                <EmptyState
                  icon={Wallet}
                  title="No matching transactions"
                  description="Add a manual transaction above or adjust your active filters."
                  testId="transaction-empty-state"
                />
              </div>
            ) : (
              <>
                {/* Mobile Card List (< md) — Zero horizontal scrolling */}
                <div className="mt-5 flex flex-col gap-3 md:hidden" data-testid="transaction-mobile-list">
                  {transactions.map((tx) => {
                    const isIncome = tx.direction === "income";
                    const isImported = tx.source !== "manual";
                    return (
                      <article
                        key={tx.id}
                        className="rounded-xl border border-border bg-elevated/40 p-4"
                        data-testid={`transaction-card-${tx.id}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {tx.description}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {formatShortDate(tx.transaction_date)} · {formatProviderName(tx.provider)}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p
                              className={`tabular-money inline-flex items-center gap-1 text-sm font-bold ${
                                isIncome ? "text-primary dark:text-jade" : "text-destructive"
                              }`}
                            >
                              {isIncome ? (
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {formatSignedTransaction(tx.amount, tx.direction)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-2.5">
                          <StatusBadge tone="neutral">{tx.category}</StatusBadge>
                          <StatusBadge tone={isIncome ? "positive" : "negative"}>
                            {isIncome ? "Income" : "Expense"}
                          </StatusBadge>
                          {isImported ? (
                            <StatusBadge tone="readonly" icon={Lock}>
                              Synced · Read-only
                            </StatusBadge>
                          ) : (
                            <StatusBadge tone="emerald">Manual</StatusBadge>
                          )}
                        </div>
                        {transactionActions(tx)}
                      </article>
                    );
                  })}
                </div>

                {/* Desktop Table (md+) */}
                <div
                  className="custom-scrollbar mt-5 hidden overflow-x-auto md:block"
                  data-testid="transaction-table-wrapper"
                >
                  <table className="min-w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Description</th>
                        <th className="px-3 py-3">Provider</th>
                        <th className="px-3 py-3">Category</th>
                        <th className="px-3 py-3">Source</th>
                        <th className="px-3 py-3">Type</th>
                        <th className="px-3 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {transactions.map((tx) => {
                        const isIncome = tx.direction === "income";
                        const isImported = tx.source !== "manual";
                        return (
                          <tr
                            key={tx.id}
                            className="transition-colors hover:bg-elevated/50"
                            data-testid={`transaction-row-${tx.id}`}
                          >
                            <td
                              className="whitespace-nowrap px-3 py-3.5 text-muted-foreground"
                              data-testid={`transaction-date-${tx.id}`}
                            >
                              {formatShortDate(tx.transaction_date)}
                            </td>
                            <td
                              className="max-w-[260px] truncate px-3 py-3.5 font-medium text-foreground"
                              data-testid={`transaction-description-${tx.id}`}
                            >
                              <span className="block truncate">{tx.description}</span>
                              {transactionActions(tx)}
                            </td>
                            <td
                              className="whitespace-nowrap px-3 py-3.5 text-muted-foreground"
                              data-testid={`transaction-provider-${tx.id}`}
                            >
                              {formatProviderName(tx.provider)}
                            </td>
                            <td className="px-3 py-3.5" data-testid={`transaction-category-${tx.id}`}>
                              <StatusBadge tone="neutral">{tx.category}</StatusBadge>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3.5">
                              {isImported ? (
                                <StatusBadge tone="readonly" icon={Lock}>
                                  Read-only
                                </StatusBadge>
                              ) : (
                                <StatusBadge tone="emerald">Manual</StatusBadge>
                              )}
                            </td>
                            <td
                              className="whitespace-nowrap px-3 py-3.5"
                              data-testid={`transaction-direction-${tx.id}`}
                            >
                              <StatusBadge tone={isIncome ? "positive" : "negative"}>
                                {isIncome ? "Income" : "Expense"}
                              </StatusBadge>
                            </td>
                            <td
                              className={`tabular-money whitespace-nowrap px-3 py-3.5 text-right font-semibold ${
                                isIncome ? "text-primary dark:text-jade" : "text-destructive"
                              }`}
                              data-testid={`transaction-amount-${tx.id}`}
                            >
                              {formatSignedTransaction(tx.amount, tx.direction)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((n) => n - 1)}
                    className={secondaryButtonClass}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <span className="tabular-money text-sm text-muted-foreground">
                    Page {page} of {pages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pages}
                    onClick={() => setPage((n) => n + 1)}
                    className={secondaryButtonClass}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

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
  const [exporting, setExporting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  const startEdit = (tx) => {
    setEditingId(tx.id);
    setFormData({
      provider: tx.provider, account_id: tx.account_id || "", amount: String(tx.amount),
      direction: tx.direction, category: tx.category, description: tx.description,
      transaction_date: tx.transaction_date,
    });
    formRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    formRef.current?.querySelector("select")?.focus({ preventScroll: true });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(defaultForm);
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
    if (saving) return;
    setSaving(true);
    try {
      const payload = { ...formData, amount: Number(formData.amount), account_id: formData.account_id || null };
      if (editingId) {
        await api.put(`/transactions/manual/${editingId}`, payload);
      } else {
        await api.post("/transactions/manual", payload);
      }
      toast.success(editingId ? "Transaction updated" : "Transaction added");
      cancelEdit();
      await loadPageData();
    } catch (error) {
      toast.error(typeof error?.response?.data?.detail === "string" ? error.response.data.detail : "Unable to save transaction");
    } finally { setSaving(false); }
  };

  const deleteTransaction = async (tx) => {
    if (saving || !window.confirm(`Delete "${tx.description}" ($${Number(tx.amount).toFixed(2)})? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await api.delete(`/transactions/manual/${tx.id}`);
      if (editingId === tx.id) cancelEdit();
      toast.success("Transaction deleted");
      if (transactions.length === 1 && page > 1) setPage(n => n - 1);
      else await loadPageData();
    } catch {
      toast.error("Unable to delete transaction");
    } finally { setSaving(false); }
  };

  const exportLedger = async () => {
    setExporting(true);
    try {
      const rows = [];
      let current = 1;
      let totalPages = 1;
      do {
        const { data } = await api.get("/transactions", { params: { ...appliedFilters, limit: 100, page: current } });
        rows.push(...data.transactions);
        totalPages = data.pagination.pages;
        current += 1;
      } while (current <= totalPages);
      const fields = ["transaction_date", "description", "provider", "category", "direction", "amount", "source"];
      const cell = (value) => {
        let text = String(value ?? "");
        if (/^[\s]*[=+@-]/.test(text) || /^[\t\r]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
      };
      const csv = [fields.join(","), ...rows.map(tx => fields.map(field => cell(tx[field])).join(","))].join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url; link.download = "financial-flow-ledger.csv"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { toast.error("Unable to export ledger"); }
    finally { setExporting(false); }
  };

  return (
    <div className="space-y-8" data-testid="transactions-page">
      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" data-testid="transactions-header-card">
        <h2 className="text-4xl font-black" data-testid="transactions-header-title">Track every transaction</h2>
        <p className="mt-2 text-sm text-stone-600" data-testid="transactions-header-subtext">
          Combine synced transactions with manual cash entries to get complete reporting.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2" data-testid="transactions-layout-grid">
        <form ref={formRef} className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" onSubmit={submitTransaction} data-testid="transaction-create-form">
          <h3 className="text-xl font-bold" data-testid="transaction-create-title">{editingId ? "Edit transaction" : "Add transaction"}</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <select
              value={formData.provider}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-provider-select"
              onChange={(event) => setFormData((prev) => ({ ...prev, provider: event.target.value }))}
            >
              <option value="venmo">Venmo</option>
              <option value="cashapp">Cash App</option>
              <option value="chime">Chime</option>
              <option value="paypal">PayPal</option>
              <option value="bank">Bank</option>
            </select>
            <select
              value={formData.account_id}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-account-select"
              onChange={(event) => setFormData((prev) => ({ ...prev, account_id: event.target.value }))}
            >
              <option value="">No account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.account_name} ({account.provider})
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Amount"
              value={formData.amount}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-amount-input"
              onChange={(event) => setFormData((prev) => ({ ...prev, amount: event.target.value }))}
            />
            <select
              value={formData.direction}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-direction-select"
              onChange={(event) => setFormData((prev) => ({ ...prev, direction: event.target.value }))}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <input
              required
              placeholder="Category"
              value={formData.category}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-category-input"
              onChange={(event) => setFormData((prev) => ({ ...prev, category: event.target.value }))}
            />
            <input
              required
              type="date"
              value={formData.transaction_date}
              className="rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-date-input"
              onChange={(event) => setFormData((prev) => ({ ...prev, transaction_date: event.target.value }))}
            />
            <input
              required
              placeholder="Description"
              className="md:col-span-2 rounded-md border border-stone-200 px-3 py-2"
              data-testid="transaction-description-input"
              value={formData.description}
              onChange={(event) => setFormData((prev) => ({ ...prev, description: event.target.value }))}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            data-testid="transaction-submit-button"
            className="mt-4 w-full rounded-lg bg-[#4A6741] px-4 py-3 text-sm font-medium text-white hover:bg-[#3D5636]"
          >
            {saving ? "Saving…" : editingId ? "Save changes" : "Save transaction"}
          </button>
          {editingId && <button type="button" disabled={saving} onClick={cancelEdit} className="mt-2 w-full rounded-lg border px-4 py-3 text-sm">Cancel edit</button>}
        </form>

        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" data-testid="transaction-filters-card">
          <h3 className="text-xl font-bold" data-testid="transaction-filters-title">Filter transactions</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              placeholder="Search description"
              value={filterInputs.search}
              data-testid="transaction-filter-search-input"
              className="rounded-md border border-stone-200 px-3 py-2"
              onChange={(event) => setFilterInputs((prev) => ({ ...prev, search: event.target.value }))}
            />
            <input
              placeholder="Category"
              value={filterInputs.category}
              data-testid="transaction-filter-category-input"
              className="rounded-md border border-stone-200 px-3 py-2"
              onChange={(event) => setFilterInputs((prev) => ({ ...prev, category: event.target.value }))}
            />
            <input
              type="date"
              value={filterInputs.start_date}
              data-testid="transaction-filter-start-date-input"
              className="rounded-md border border-stone-200 px-3 py-2"
              onChange={(event) => setFilterInputs((prev) => ({ ...prev, start_date: event.target.value }))}
            />
            <input
              type="date"
              value={filterInputs.end_date}
              data-testid="transaction-filter-end-date-input"
              className="rounded-md border border-stone-200 px-3 py-2"
              onChange={(event) => setFilterInputs((prev) => ({ ...prev, end_date: event.target.value }))}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="transaction-apply-filters-button"
              className="rounded-lg bg-[#4A6741] px-4 py-2 text-sm font-medium text-white"
              onClick={() => { setPage(1); setAppliedFilters(filterInputs); }}
            >
              Apply filters
            </button>
            <button
              type="button"
              data-testid="transaction-reset-filters-button"
              className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium"
              onClick={() => {
                setPage(1);
                setFilterInputs(defaultFilters);
                setAppliedFilters(defaultFilters);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm" data-testid="transaction-table-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold" data-testid="transaction-table-title">Transaction ledger</h3>
          <button type="button" disabled={exporting || status !== "ready"} onClick={exportLedger} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">{exporting ? "Exporting…" : "Download CSV"}</button>
        </div>
        {status === "loading" && <p role="status">Loading transactions…</p>}
        {status === "error" && <p role="alert">Unable to load transactions. <button onClick={loadPageData} className="underline">Retry</button></p>}
        {status === "ready" && <>
        <div className="custom-scrollbar mt-4 overflow-x-auto" data-testid="transaction-table-wrapper">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-[0.18em] text-stone-500">
                <th className="px-2 py-3">Date</th>
                <th className="px-2 py-3">Description</th>
                <th className="px-2 py-3">Provider</th>
                <th className="px-2 py-3">Category</th>
                <th className="px-2 py-3">Type</th>
                <th className="px-2 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-stone-100" data-testid={`transaction-row-${tx.id}`}>
                  <td className="px-2 py-3" data-testid={`transaction-date-${tx.id}`}>{tx.transaction_date}</td>
                  <td className="px-2 py-3" data-testid={`transaction-description-${tx.id}`}>{tx.description}
                    {tx.source === "manual" ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" disabled={saving} onClick={() => startEdit(tx)} className="rounded border px-3 py-2 text-xs font-medium disabled:opacity-50" aria-label={`Edit ${tx.description}`}>Edit</button>
                        <button type="button" disabled={saving} onClick={() => deleteTransaction(tx)} className="rounded border border-red-200 px-3 py-2 text-xs font-medium text-red-700 disabled:opacity-50" aria-label={`Delete ${tx.description}`}>Delete</button>
                      </div>
                    ) : <span className="mt-1 block text-xs text-stone-500">Synced · read only</span>}
                  </td>
                  <td className="px-2 py-3 capitalize" data-testid={`transaction-provider-${tx.id}`}>{tx.provider}</td>
                  <td className="px-2 py-3" data-testid={`transaction-category-${tx.id}`}>{tx.category}</td>
                  <td className="px-2 py-3 capitalize" data-testid={`transaction-direction-${tx.id}`}>{tx.direction}</td>
                  <td className={`px-2 py-3 text-right font-medium ${tx.direction === "income" ? "text-[#4A6741]" : "text-[#C75D40]"}`} data-testid={`transaction-amount-${tx.id}`}>
                    {tx.direction === "income" ? "+" : "-"}${tx.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!transactions.length && (
            <p className="py-8 text-center text-sm text-stone-500" data-testid="transaction-empty-state">
              No transactions yet.
            </p>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button disabled={page <= 1} onClick={() => setPage(n => n - 1)} className="rounded border px-3 py-2 disabled:opacity-50">Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(n => n + 1)} className="rounded border px-3 py-2 disabled:opacity-50">Next</button>
        </div></>}
      </section>
    </div>
  );
}

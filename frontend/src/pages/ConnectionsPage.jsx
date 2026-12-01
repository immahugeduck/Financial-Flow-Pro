import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Landmark,
  Loader2,
  Plus,
  RefreshCw,
  Unlink,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatCurrency, formatProviderName } from "@/lib/format";
import { PlaidConnectButton } from "@/components/providers/PlaidConnectButton";
import {
  EmptyState,
  PageHeader,
  PanelSkeleton,
  ProviderGlyph,
  StatusBadge,
  fieldInputClass,
  ghostDangerButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

const initialForm = {
  provider: "venmo",
  account_name: "",
  account_type: "wallet",
  current_balance: "",
};

export default function ConnectionsPage() {
  const [status, setStatus] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [plaidItems, setPlaidItems] = useState([]);
  const [plaidConfigured, setPlaidConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncingItems, setSyncingItems] = useState({});
  const [savingManual, setSavingManual] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  const loadData = useCallback(async () => {
    try {
      const [providersResponse, accountsResponse, plaidItemsResponse] = await Promise.all([
        api.get("/connections/providers"),
        api.get("/connections/accounts"),
        api.get("/connections/plaid/items"),
      ]);
      setStatus(providersResponse.data.providers || []);
      setAccounts(accountsResponse.data.accounts || []);
      setPlaidItems(plaidItemsResponse.data.items || []);
      setPlaidConfigured(Boolean(providersResponse.data.plaid_configured));
    } catch {
      toast.error("Failed to load account connections");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addManualConnection = async (event) => {
    event.preventDefault();
    setSavingManual(true);
    try {
      await api.post("/connections/manual", {
        ...formData,
        current_balance: Number(formData.current_balance || 0),
      });
      toast.success("Manual account connected");
      setFormData(initialForm);
      loadData();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Unable to create manual connection");
    } finally {
      setSavingManual(false);
    }
  };

  const syncPlaidItem = async (itemId, silent = false) => {
    try {
      setSyncingItems((prev) => ({ ...prev, [itemId]: true }));
      const response = await api.post(`/connections/plaid/sync-item/${itemId}`);
      const isPending = Boolean(response.data?.sync?.transactions_pending);
      if (!silent) {
        if (isPending) {
          toast.info("Sync started. Transactions are still preparing from institution.");
        } else {
          toast.success("Institution synced successfully");
        }
      }
      await loadData();
      return response.data;
    } catch (error) {
      if (!silent) {
        toast.error(error?.response?.data?.detail || "Unable to sync this institution");
      }
      return null;
    } finally {
      setSyncingItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  const pollUntilTransactionsReady = async (itemId) => {
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      await new Promise((resolve) => {
        setTimeout(resolve, 4000);
      });

      const response = await syncPlaidItem(itemId, true);
      const stillPending = Boolean(response?.sync?.transactions_pending);
      if (!stillPending) {
        toast.success("Plaid transactions finished syncing");
        return;
      }
    }
    toast.info("Transactions are still processing. You can tap Sync later.");
  };

  const handlePlaidConnected = async (connectionResponse) => {
    await loadData();
    const itemId = connectionResponse?.item_id;
    const pending = Boolean(connectionResponse?.sync?.transactions_pending);
    if (itemId && pending) {
      pollUntilTransactionsReady(itemId);
    }
  };

  const unlinkPlaidItem = async (itemId) => {
    try {
      await api.delete(`/connections/plaid/item/${itemId}`);
      toast.success("Institution unlinked successfully");
      await loadData();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Unable to unlink institution");
    }
  };

  const syncAllPlaid = async () => {
    setSyncingAll(true);
    try {
      const response = await api.post("/connections/plaid/sync");
      const pendingCount = Number(response.data?.pending_items || 0);
      if (pendingCount > 0) {
        toast.info(`${pendingCount} institution(s) still preparing transactions`);
      } else {
        toast.success("Plaid sync complete");
      }
      await loadData();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Unable to sync Plaid");
    } finally {
      setSyncingAll(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8" data-testid="connections-page">
      <PageHeader
        eyebrow="Connected Accounts"
        title="Banks, wallets, and manual balances"
        description="Link supported institutions through Plaid for automatic transaction sync, or track manual wallet balances."
        testIdPrefix="connections-header"
      />

      {/* Plaid Linking Section */}
      <section
        className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-5 dark:from-forest/45 md:p-6"
        data-testid="plaid-connect-section"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-foreground" data-testid="plaid-connect-title">
                Real-Time Bank Linking
              </h2>
              <span className="sr-only" data-testid="plaid-configuration-label">
                Plaid status
              </span>
              <StatusBadge
                tone={plaidConfigured ? "positive" : "warning"}
                data-testid="plaid-configuration-status"
              >
                {plaidConfigured ? "Plaid Configured" : "Plaid Keys Missing"}
              </StatusBadge>
            </div>
            <p
              className="mt-1.5 max-w-2xl text-sm text-muted-foreground"
              data-testid="plaid-connect-description"
            >
              Connect checking, savings, and credit accounts securely via Plaid to synchronize balances and read-only transaction history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <PlaidConnectButton onConnected={handlePlaidConnected} />
            <button
              type="button"
              disabled={syncingAll}
              data-testid="plaid-sync-button"
              className={secondaryButtonClass}
              onClick={syncAllPlaid}
            >
              <RefreshCw
                className={`h-4 w-4 ${syncingAll ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{syncingAll ? "Syncing…" : "Sync Plaid"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Linked Institutions */}
      <section
        className="rounded-2xl border border-border bg-card p-5 md:p-6"
        data-testid="plaid-institutions-card"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground" data-testid="plaid-institutions-title">
              Linked Institutions
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage active Plaid connections and trigger on-demand refreshes
            </p>
          </div>
          <StatusBadge tone="neutral" data-testid="plaid-institutions-count">
            {plaidItems.length} linked
          </StatusBadge>
        </div>

        <div className="mt-5" data-testid="plaid-institutions-grid">
          {loading ? (
            <PanelSkeleton rows={2} className="border-0 p-0" />
          ) : plaidItems.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {plaidItems.map((item) => (
                <article
                  key={item.item_id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-elevated/45 p-4"
                  data-testid={`plaid-item-card-${item.item_id}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="font-semibold text-foreground"
                        data-testid={`plaid-item-name-${item.item_id}`}
                      >
                        {item.institution_name}
                      </p>
                      <StatusBadge tone="positive" icon={CheckCircle2}>
                        Active
                      </StatusBadge>
                    </div>
                    <p
                      className="mt-1.5 text-xs text-muted-foreground"
                      data-testid={`plaid-item-accounts-${item.item_id}`}
                    >
                      Accounts: {item.account_count} · Last sync: {item.last_synced_at || "Not synced yet"}
                    </p>
                    <p
                      className="mt-1 truncate font-mono text-[11px] text-muted-foreground/80"
                      data-testid={`plaid-item-meta-${item.item_id}`}
                    >
                      Item ID: {item.item_id}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid={`plaid-item-sync-button-${item.item_id}`}
                      disabled={Boolean(syncingItems[item.item_id])}
                      className={primaryButtonClass}
                      onClick={() => syncPlaidItem(item.item_id)}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${syncingItems[item.item_id] ? "animate-spin" : ""}`}
                        aria-hidden="true"
                      />
                      <span>{syncingItems[item.item_id] ? "Syncing…" : "Sync Now"}</span>
                    </button>
                    <button
                      type="button"
                      data-testid={`plaid-item-unlink-button-${item.item_id}`}
                      className={ghostDangerButtonClass}
                      onClick={() => unlinkPlaidItem(item.item_id)}
                    >
                      <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unlink</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Landmark}
              title="No Plaid institutions linked yet"
              description="Use Connect with Plaid above to link your bank accounts, or add a manual account below."
              testId="plaid-institutions-empty-state"
            />
          )}
        </div>
      </section>

      {/* Provider Summary Grid */}
      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        data-testid="provider-status-grid"
      >
        {status.map((item) => (
          <article
            key={item.provider}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-4"
            data-testid={`provider-card-${item.provider}`}
          >
            <div className="flex items-center justify-between gap-2">
              <ProviderGlyph provider={item.provider} />
              <StatusBadge
                tone={item.connected ? "positive" : "neutral"}
                data-testid={`provider-connected-status-${item.provider}`}
              >
                {item.connected ? "Connected" : "Idle"}
              </StatusBadge>
            </div>

            <div className="mt-4">
              <h3
                className="text-base font-semibold text-foreground"
                data-testid={`provider-name-${item.provider}`}
              >
                {formatProviderName(item.provider)}
              </h3>
              <p
                className="mt-0.5 text-xs text-muted-foreground"
                data-testid={`provider-account-count-${item.provider}`}
              >
                {item.account_count} {item.account_count === 1 ? "account" : "accounts"}
              </p>
              <p
                className="tabular-money mt-3 text-lg font-bold text-foreground"
                data-testid={`provider-balance-${item.provider}`}
              >
                {formatCurrency(item.total_balance)}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Manual Connection Form + Connected Accounts List */}
      <section
        className="grid grid-cols-1 gap-6 xl:grid-cols-2"
        data-testid="manual-connection-layout"
      >
        <form
          className="rounded-2xl border border-border bg-card p-5 md:p-6"
          onSubmit={addManualConnection}
          data-testid="manual-connection-form"
        >
          <h2 className="text-lg font-semibold text-foreground" data-testid="manual-connection-title">
            Add Manual Account
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Track balances for wallets or accounts not linked through Plaid
          </p>

          <div className="mt-5 flex flex-col gap-3.5">
            <div>
              <label htmlFor="mc-provider" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Provider
              </label>
              <select
                id="mc-provider"
                value={formData.provider}
                data-testid="manual-connection-provider-select"
                className={fieldInputClass}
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
              <label htmlFor="mc-name" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Account name
              </label>
              <input
                id="mc-name"
                required
                placeholder="e.g. Operating Checking or Venmo Wallet"
                value={formData.account_name}
                data-testid="manual-connection-account-name-input"
                className={fieldInputClass}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, account_name: event.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="mc-type" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Account type
                </label>
                <select
                  id="mc-type"
                  value={formData.account_type}
                  data-testid="manual-connection-account-type-select"
                  className={fieldInputClass}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, account_type: event.target.value }))
                  }
                >
                  <option value="wallet">Wallet</option>
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                  <option value="credit">Credit</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="mc-balance" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Current balance (USD)
                </label>
                <input
                  id="mc-balance"
                  required
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.current_balance}
                  data-testid="manual-connection-balance-input"
                  className={`${fieldInputClass} tabular-money`}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, current_balance: event.target.value }))
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingManual}
              data-testid="manual-connection-submit-button"
              className={`${primaryButtonClass} mt-2 w-full`}
            >
              {savingManual ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{savingManual ? "Saving…" : "Save Manual Account"}</span>
            </button>
          </div>
        </form>

        <article
          className="rounded-2xl border border-border bg-card p-5 md:p-6"
          data-testid="connected-accounts-list-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                className="text-lg font-semibold text-foreground"
                data-testid="connected-accounts-list-title"
              >
                All Tracked Accounts
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Combined Plaid and manual balances
              </p>
            </div>
            <StatusBadge tone="neutral">{accounts.length} total</StatusBadge>
          </div>

          <div className="mt-5 flex flex-col gap-3" data-testid="connected-accounts-list">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated/40 p-3.5"
                data-testid={`connected-account-item-${account.id}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ProviderGlyph provider={account.provider} />
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      data-testid={`connected-account-name-${account.id}`}
                    >
                      {account.account_name}
                    </p>
                    <p
                      className="truncate text-xs capitalize text-muted-foreground"
                      data-testid={`connected-account-meta-${account.id}`}
                    >
                      {formatProviderName(account.provider)} · {account.account_type} · {account.source}
                    </p>
                  </div>
                </div>
                <p
                  className="tabular-money shrink-0 text-sm font-bold text-primary dark:text-jade"
                  data-testid={`connected-account-balance-${account.id}`}
                >
                  {formatCurrency(account.current_balance)}
                </p>
              </div>
            ))}

            {!accounts.length && (
              <EmptyState
                icon={Wallet}
                title="No accounts connected yet"
                description="Add a manual account on the left or connect an institution through Plaid."
                testId="connected-accounts-empty-state"
              />
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

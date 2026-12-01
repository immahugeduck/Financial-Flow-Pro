import { useState } from "react";
import { Download, Loader2, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import {
  StatusBadge,
  fieldInputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

export const WeeklyAdvisorCard = () => {
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [review, setReview] = useState(null);

  const runWeeklyReview = async () => {
    try {
      setLoading(true);
      const response = await api.post("/advisor/weekly-review", {
        custom_prompt: customPrompt,
      });
      setReview(response.data);
      toast.success("Weekly advisor review generated");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not generate weekly review");
    } finally {
      setLoading(false);
    }
  };

  const exportAdvisorPdf = async () => {
    if (!review) return;
    try {
      setExportingPdf(true);
      const response = await api.post(
        "/advisor/weekly-review/pdf",
        { review_data: review },
        { responseType: "blob" },
      );
      const fileUrl = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const anchor = document.createElement("a");
      anchor.href = fileUrl;
      anchor.download = "financial-flow-weekly-advisor.pdf";
      anchor.click();
      URL.revokeObjectURL(fileUrl);
      toast.success("Advisor PDF exported");
    } catch {
      toast.error("Could not export advisor PDF");
    } finally {
      setExportingPdf(false);
    }
  };

  const scoreTone =
    !review ? "neutral" : review.score >= 75 ? "positive" : review.score >= 50 ? "warning" : "negative";

  return (
    <section
      className="rounded-2xl border border-border bg-card p-5 md:p-6"
      data-testid="weekly-advisor-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary dark:text-jade" aria-hidden="true" />
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em] text-primary"
              data-testid="weekly-advisor-label"
            >
              AI Financial Advisor
            </p>
          </div>
          <h2
            className="mt-1.5 text-xl font-bold tracking-tight text-foreground md:text-2xl"
            data-testid="weekly-advisor-title"
          >
            Weekly Financial Health Score
          </h2>
          <p className="mt-1 text-sm text-muted-foreground" data-testid="weekly-advisor-subtext">
            Evaluate week-over-week cash flow shifts and receive three focused action steps.
          </p>
        </div>

        {review && (
          <div className="flex items-center gap-4 rounded-xl border border-primary/30 bg-forest/45 px-4 py-3">
            <div>
              <p
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
                data-testid="weekly-score-label"
              >
                Current Score
              </p>
              <p
                className="tabular-money mt-0.5 text-3xl font-bold text-primary dark:text-jade"
                data-testid="weekly-score-value"
              >
                {review.score}
                <span className="text-base font-medium text-muted-foreground">/100</span>
              </p>
            </div>
            <StatusBadge tone={scoreTone} data-testid="weekly-score-status">
              {review.label}
            </StatusBadge>
          </div>
        )}
      </div>

      <div
        className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto] md:items-start"
        data-testid="weekly-advisor-controls"
      >
        <div>
          <label htmlFor="weekly-advisor-focus" className="sr-only">
            Optional custom focus for weekly review
          </label>
          <textarea
            id="weekly-advisor-focus"
            rows={2}
            value={customPrompt}
            data-testid="weekly-advisor-custom-prompt-input"
            placeholder="Optional focus (e.g. reduce recurring subscriptions and protect cash reserves)"
            className={fieldInputClass}
            onChange={(event) => setCustomPrompt(event.target.value)}
          />
        </div>
        <button
          type="button"
          data-testid="weekly-advisor-run-button"
          disabled={loading}
          onClick={runWeeklyReview}
          className={primaryButtonClass}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{loading ? "Running review…" : "Run Weekly Review"}</span>
        </button>
        <button
          type="button"
          data-testid="weekly-advisor-export-pdf-button"
          disabled={!review || exportingPdf}
          onClick={exportAdvisorPdf}
          className={secondaryButtonClass}
        >
          {exportingPdf ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{exportingPdf ? "Exporting…" : "Export PDF"}</span>
        </button>
      </div>

      {review && (
        <div
          className="ec-fade-up mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3"
          data-testid="weekly-advisor-results-grid"
        >
          <article
            className="rounded-xl border border-border bg-elevated/45 p-4"
            data-testid="weekly-advisor-why-card"
          >
            <h3
              className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              data-testid="weekly-advisor-why-title"
            >
              Why it changed
            </h3>
            <ul
              className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-foreground"
              data-testid="weekly-advisor-why-list"
            >
              {(review.why_changed || []).map((line, index) => (
                <li key={`${line}-${index}`} data-testid={`weekly-advisor-why-item-${index}`}>
                  • {line}
                </li>
              ))}
              {!review.why_changed?.length && (
                <li className="text-muted-foreground" data-testid="weekly-advisor-why-empty">
                  No major week-over-week change detected.
                </li>
              )}
            </ul>
          </article>

          <article
            className="rounded-xl border border-border bg-elevated/45 p-4"
            data-testid="weekly-advisor-actions-card"
          >
            <h3
              className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              data-testid="weekly-advisor-actions-title"
            >
              3 action steps
            </h3>
            <ol
              className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-foreground"
              data-testid="weekly-advisor-actions-list"
            >
              {(review.action_steps || []).map((line, index) => (
                <li key={`${line}-${index}`} data-testid={`weekly-advisor-action-item-${index}`}>
                  <span className="font-semibold text-primary dark:text-jade">{index + 1}.</span> {line}
                </li>
              ))}
            </ol>
          </article>

          <article
            className="rounded-xl border border-border bg-elevated/45 p-4"
            data-testid="weekly-advisor-comparison-card"
          >
            <h3
              className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              data-testid="weekly-advisor-comparison-title"
            >
              Week comparison
            </h3>
            <div
              className="mt-3 flex flex-col gap-3 text-sm"
              data-testid="weekly-advisor-comparison-values"
            >
              <div className="flex items-center justify-between gap-2" data-testid="weekly-advisor-expense-change-value">
                <span className="text-muted-foreground">Expense change</span>
                <span className="tabular-money inline-flex items-center gap-1 font-semibold text-foreground">
                  {Number(review.comparison?.expense_change_pct ?? 0) <= 0 ? (
                    <TrendingDown className="h-3.5 w-3.5 text-primary dark:text-jade" aria-hidden="true" />
                  ) : (
                    <TrendingUp className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                  )}
                  {review.comparison?.expense_change_pct ?? 0}%
                </span>
              </div>
              <div className="flex items-center justify-between gap-2" data-testid="weekly-advisor-net-change-value">
                <span className="text-muted-foreground">Net change</span>
                <span
                  className={`tabular-money font-semibold ${
                    Number(review.comparison?.net_change ?? 0) >= 0
                      ? "text-primary dark:text-jade"
                      : "text-destructive"
                  }`}
                >
                  {formatCurrency(review.comparison?.net_change ?? 0, { showSign: true })}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2" data-testid="weekly-advisor-ratio-change-value">
                <span className="text-muted-foreground">Income/cost change</span>
                <span className="tabular-money font-semibold text-foreground">
                  {review.comparison?.income_cost_ratio_change ?? 0}
                </span>
              </div>
            </div>
          </article>

          <article
            className="rounded-xl border border-border bg-elevated/45 p-4 lg:col-span-3"
            data-testid="weekly-advisor-ai-notes-card"
          >
            <h3
              className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
              data-testid="weekly-advisor-ai-notes-title"
            >
              Advisor AI analysis
            </h3>
            <pre
              className="custom-scrollbar mt-3 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground"
              data-testid="weekly-advisor-ai-notes-content"
            >
              {review.advisor_analysis || "AI notes unavailable — metrics and action steps are still provided."}
            </pre>
          </article>
        </div>
      )}
    </section>
  );
};

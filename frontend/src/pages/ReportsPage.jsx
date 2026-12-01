import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatShortDate } from "@/lib/format";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
  fieldInputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

const defaultPayload = {
  title: "Financial Flow Report",
  filters: {
    provider: "",
    category: "",
    start_date: "",
    end_date: "",
  },
  prompt: "",
};

export default function ReportsPage() {
  const [payload, setPayload] = useState(defaultPayload);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const response = await api.get("/reports");
      const all = response.data.reports || [];
      setReports(all);
      setSelectedReport((prev) => prev ?? (all[0] || null));
    } catch {
      toast.error("Failed to load reports");
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const generateReport = async (event) => {
    event.preventDefault();
    try {
      setGenerating(true);
      const response = await api.post("/reports/generate", payload);
      setSelectedReport(response.data);
      toast.success("Report generated");
      loadReports();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Report generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const downloadPdf = async () => {
    if (!selectedReport?.id) return;
    setDownloading(true);
    try {
      const response = await api.get(`/reports/${selectedReport.id}/pdf`, {
        responseType: "blob",
      });
      const fileUrl = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const anchor = document.createElement("a");
      anchor.href = fileUrl;
      anchor.download = `${selectedReport.title || "report"}.pdf`;
      anchor.click();
      URL.revokeObjectURL(fileUrl);
    } catch {
      toast.error("Could not download PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8" data-testid="reports-page">
      <PageHeader
        eyebrow="Financial Reporting"
        title="Generate custom PDF reports"
        description="Combine provider, category, and date filters with tailored analysis instructions, then export clean Financial Flow PDFs."
        testIdPrefix="reports-header"
      />

      <section
        className="grid grid-cols-1 gap-6 xl:grid-cols-2"
        data-testid="report-builder-layout"
      >
        {/* Builder Form */}
        <form
          className="rounded-2xl border border-primary/30 bg-card p-5 md:p-6"
          onSubmit={generateReport}
          data-testid="report-builder-form"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-foreground" data-testid="report-builder-title">
                Report Builder
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Configure scope and custom focus before generating
              </p>
            </div>
            <StatusBadge tone="emerald" icon={Sparkles}>
              PDF Ready
            </StatusBadge>
          </div>

          <div className="mt-5 flex flex-col gap-3.5">
            <div>
              <label htmlFor="report-title" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Report title
              </label>
              <input
                id="report-title"
                required
                className={fieldInputClass}
                data-testid="report-title-input"
                value={payload.title}
                onChange={(event) => setPayload((prev) => ({ ...prev, title: event.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="report-provider" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Provider
                </label>
                <select
                  id="report-provider"
                  className={fieldInputClass}
                  data-testid="report-filter-provider-select"
                  value={payload.filters.provider}
                  onChange={(event) =>
                    setPayload((prev) => ({
                      ...prev,
                      filters: { ...prev.filters, provider: event.target.value },
                    }))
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
                <label htmlFor="report-category" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Category
                </label>
                <input
                  id="report-category"
                  placeholder="Optional category filter"
                  className={fieldInputClass}
                  data-testid="report-filter-category-input"
                  value={payload.filters.category}
                  onChange={(event) =>
                    setPayload((prev) => ({
                      ...prev,
                      filters: { ...prev.filters, category: event.target.value },
                    }))
                  }
                />
              </div>

              <div>
                <label htmlFor="report-start" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Start date
                </label>
                <input
                  id="report-start"
                  type="date"
                  className={fieldInputClass}
                  data-testid="report-filter-start-date-input"
                  value={payload.filters.start_date}
                  onChange={(event) =>
                    setPayload((prev) => ({
                      ...prev,
                      filters: { ...prev.filters, start_date: event.target.value },
                    }))
                  }
                />
              </div>

              <div>
                <label htmlFor="report-end" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  End date
                </label>
                <input
                  id="report-end"
                  type="date"
                  className={fieldInputClass}
                  data-testid="report-filter-end-date-input"
                  value={payload.filters.end_date}
                  onChange={(event) =>
                    setPayload((prev) => ({
                      ...prev,
                      filters: { ...prev.filters, end_date: event.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label htmlFor="report-prompt" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Analysis instructions (optional)
              </label>
              <textarea
                id="report-prompt"
                rows={6}
                className={fieldInputClass}
                placeholder="Example: Highlight recurring expenses over $50 and outline opportunities to improve net monthly cash flow."
                data-testid="report-ai-prompt-input"
                value={payload.prompt}
                onChange={(event) => setPayload((prev) => ({ ...prev, prompt: event.target.value }))}
              />
            </div>

            <button
              type="submit"
              data-testid="report-generate-button"
              disabled={generating}
              className={`${primaryButtonClass} mt-1 w-full`}
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{generating ? "Generating Report…" : "Generate Report"}</span>
            </button>
          </div>
        </form>

        {/* Preview Panel */}
        <article
          className="flex flex-col rounded-2xl border border-border bg-card p-5 md:p-6"
          data-testid="report-preview-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground" data-testid="report-preview-title">
                Report Preview
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Review structured output before downloading PDF
              </p>
            </div>
            <button
              type="button"
              data-testid="download-pdf-button"
              className={secondaryButtonClass}
              onClick={downloadPdf}
              disabled={!selectedReport?.id || downloading}
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{downloading ? "Downloading…" : "Download PDF"}</span>
            </button>
          </div>

          <div className="mt-5 flex flex-1 flex-col rounded-xl border border-border bg-elevated/45 p-4">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <p
                className="truncate text-sm font-semibold text-foreground"
                data-testid="report-preview-document-title"
              >
                {selectedReport?.title || "No report selected"}
              </p>
              {selectedReport?.created_at && (
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatShortDate(selectedReport.created_at)}
                </span>
              )}
            </div>

            {selectedReport?.content ? (
              <pre
                className="custom-scrollbar mt-4 max-h-[440px] flex-1 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground sm:text-sm"
                data-testid="report-preview-content"
              >
                {selectedReport.content}
              </pre>
            ) : (
              <div className="my-auto py-8" data-testid="report-preview-content">
                <EmptyState
                  icon={FileText}
                  title="No report preview yet"
                  description="Generate a report on the left or select one from your report history below."
                />
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Report History */}
      <section
        className="rounded-2xl border border-border bg-card p-5 md:p-6"
        data-testid="report-history-card"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-foreground" data-testid="report-history-title">
              Report History
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select any previously generated report to preview or export
            </p>
          </div>
          <StatusBadge tone="neutral">{reports.length} saved</StatusBadge>
        </div>

        <div className="mt-5" data-testid="report-history-grid">
          {reports.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {reports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                return (
                  <button
                    type="button"
                    key={report.id}
                    data-testid={`report-history-item-${report.id}`}
                    className={`ec-press flex min-h-[72px] flex-col justify-between rounded-xl border p-4 text-left ${
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-elevated/40 hover:border-primary/40 hover:bg-elevated"
                    }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      data-testid={`report-history-title-${report.id}`}
                    >
                      {report.title}
                    </p>
                    <p
                      className="mt-1.5 text-xs text-muted-foreground"
                      data-testid={`report-history-date-${report.id}`}
                    >
                      {formatShortDate(report.created_at)}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No reports generated yet"
              description="Your generated reports will appear here for quick review and PDF download."
              testId="report-history-empty-state"
            />
          )}
        </div>
      </section>
    </div>
  );
}

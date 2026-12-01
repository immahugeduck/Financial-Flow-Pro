import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  ThemeToggle,
  fieldInputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/emerald/EmeraldPrimitives";

function AuthFlowArtwork() {
  return (
    <div className="relative mt-10 rounded-2xl border border-[#263A30] bg-[#101A15]/90 p-6">
      <div className="flex items-center justify-between text-xs text-[#9CAFA5]">
        <span className="font-medium uppercase tracking-[0.16em] text-[#4ADE80]">
          Cash Flow Architecture
        </span>
        <span className="tabular-money text-[#D1FAE5]">Real-time ledger</span>
      </div>

      <svg
        viewBox="0 0 420 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mt-5 h-36 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="authAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="35" x2="420" y2="35" stroke="#263A30" strokeDasharray="4 6" />
        <line x1="0" y1="80" x2="420" y2="80" stroke="#263A30" strokeDasharray="4 6" />
        <line x1="0" y1="125" x2="420" y2="125" stroke="#263A30" strokeDasharray="4 6" />
        <path
          d="M8 124 C 68 118, 96 96, 148 92 C 204 88, 240 62, 294 52 C 344 42, 378 26, 412 16 L 412 142 L 8 142 Z"
          fill="url(#authAreaGrad)"
        />
        <path
          d="M8 124 C 68 118, 96 96, 148 92 C 204 88, 240 62, 294 52 C 344 42, 378 26, 412 16"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
          className="ec-flow-line"
        />
        <circle cx="412" cy="16" r="5" fill="#4ADE80" />
        <circle cx="412" cy="16" r="10" fill="#4ADE80" fillOpacity="0.22" />
      </svg>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#263A30] pt-4 text-xs">
        <div>
          <p className="text-[#9CAFA5]">Accounts</p>
          <p className="mt-1 font-semibold text-[#F4F8F5]">Manual + bank linking</p>
        </div>
        <div>
          <p className="text-[#9CAFA5]">Reporting</p>
          <p className="mt-1 font-semibold text-[#F4F8F5]">Custom PDFs</p>
        </div>
        <div>
          <p className="text-[#9CAFA5]">Advisor</p>
          <p className="mt-1 font-semibold text-[#4ADE80]">Weekly Score</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, register, isAuthenticated } = useAuth();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState(initialMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    api.get("/auth/google-config").then(({ data }) => { if (active) setGoogleEnabled(Boolean(data.enabled)); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFormError("");
    if (nextMode === "register") {
      setSearchParams({ mode: "register" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await login({ email: formData.email.trim(), password: formData.password });
      } else {
        await register({
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });
      }
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const detail = error?.response?.data?.detail;
      const message = typeof detail === "string" ? detail : "Authentication failed. Please check your credentials.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "";
    window.location.href = `${backendUrl}/api/auth/google/start`;
  };

  return (
    <div
      className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1.15fr_1fr]"
      data-testid="auth-page"
    >
      {/* Desktop Left Brand Showcase */}
      <aside
        className="ec-split-canvas relative hidden flex-col justify-between border-r border-[#263A30] bg-[#080D0B] p-10 text-[#F4F8F5] lg:flex xl:p-14"
        data-testid="auth-hero-section"
      >
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Back to Financial Flow Pro home">
            <BrandLogo variant="primary" tone="dark" showTagline />
          </Link>
        </div>

        <div className="my-auto max-w-lg py-8">
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4ADE80]"
            data-testid="auth-hero-label"
          >
            Emerald Capital Command Center
          </p>
          <h1
            className="mt-4 text-balance text-4xl font-extrabold leading-tight tracking-tight text-[#F4F8F5]"
            data-testid="auth-hero-heading"
          >
            See every account, track every dollar, and act with clarity.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#9CAFA5]">
            Log manual cash activity and generate structured PDF reports from one calm workspace. Automated bank linking is in testing.
          </p>

          <AuthFlowArtwork />

          <ul className="mt-8 flex flex-col gap-2.5 text-sm text-[#D1FAE5]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
              <span>Unified balances, income, expenses, and net cash flow</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
              <span>Exportable CSV ledgers and custom PDF financial reports</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
              <span>Weekly Financial Health Score with actionable next steps</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#9CAFA5]">
          Financial Flow Pro · Clarity. Control. Confidence.
        </p>
      </aside>

      {/* Right Focused Auth Panel (Single column on mobile) */}
      <section
        className="flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-10"
        data-testid="auth-form-section"
      >
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <div className="lg:hidden">
            <BrandLogo variant="compact" />
          </div>
          <ThemeToggle />
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <div className="ec-fade-up rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <p
              className="text-xs font-semibold uppercase tracking-[0.18em] text-primary"
              data-testid="auth-form-label"
            >
              {mode === "login" ? "Welcome back" : "Get started"}
            </p>
            <h2
              className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              data-testid="auth-form-heading"
            >
              {mode === "login" ? "Sign in to your workspace" : "Create your account"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === "login"
                ? "Enter your credentials to access your financial command center."
                : "Set up your Financial Flow Pro account in under a minute."}
            </p>

            {/* Mode Switcher */}
            <div
              className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-elevated/70 p-1"
              data-testid="auth-mode-toggle"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                data-testid="auth-mode-login-button"
                className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors ${
                  mode === "login"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => switchMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                data-testid="auth-mode-register-button"
                className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors ${
                  mode === "register"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => switchMode("register")}
              >
                Create Account
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form className="mt-6 flex flex-col gap-4" onSubmit={submitForm} data-testid="auth-main-form">
              {mode === "register" && (
                <div>
                  <label
                    className="mb-1.5 block text-sm font-medium text-foreground"
                    htmlFor="full_name"
                  >
                    Full name
                  </label>
                  <input
                    id="full_name"
                    autoComplete="name"
                    required
                    placeholder="Alex Morgan"
                    data-testid="auth-full-name-input"
                    className={fieldInputClass}
                    value={formData.full_name}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, full_name: event.target.value }))
                    }
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="email">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@company.com"
                  data-testid="auth-email-input"
                  className={fieldInputClass}
                  value={formData.email}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, email: event.target.value }))
                  }
                />
              </div>

              <div>
                <label
                  className="mb-1.5 block text-sm font-medium text-foreground"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    data-testid="auth-password-input"
                    className={`${fieldInputClass} pr-12`}
                    value={formData.password}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, password: event.target.value }))
                    }
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                data-testid="auth-submit-button"
                disabled={isSubmitting}
                className={`${primaryButtonClass} mt-2 w-full py-3`}
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {isSubmitting
                    ? "Authenticating…"
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                </span>
              </button>
            </form>

            {googleEnabled && <>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-[0.14em]">
                <span className="bg-card px-3 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              data-testid="google-oauth-start-button"
              className={`${secondaryButtonClass} w-full py-3`}
              onClick={handleGoogleSignIn}
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
            <p
              className="mt-3 text-center text-xs text-muted-foreground"
              data-testid="google-oauth-status-text"
            >
              Google sign-in is configured.
            </p>
            </>}
          </div>
        </div>

        <p className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground lg:hidden">
          Financial Flow Pro · Clarity. Control. Confidence.
        </p>
      </section>
    </div>
  );
}

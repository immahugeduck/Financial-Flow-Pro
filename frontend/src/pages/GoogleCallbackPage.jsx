import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BrandSymbol } from "@/components/brand/BrandLogo";

export default function GoogleCallbackPage() {
  const started = useRef(false);
  const navigate = useNavigate();
  const { completeTokenLogin } = useAuth();

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.hash.slice(1)).get("code");
    window.history.replaceState(null, "", window.location.pathname);
    if (!token) {
      toast.error("Google login failed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    api
      .post("/auth/google/exchange", { code: token })
      .then(({ data }) => completeTokenLogin(data.token))
      .then(() => {
        toast.success("Google login successful");
        navigate("/dashboard", { replace: true });
      })
      .catch(() => {
        toast.error("Google login failed. Please try again.");
        navigate("/login", { replace: true });
      });
  }, [navigate, completeTokenLogin]);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground"
      data-testid="google-callback-page"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
        <BrandSymbol size={44} />
        <div className="flex items-center gap-2.5 text-sm font-medium text-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          <p data-testid="google-callback-status-text">Finalizing Google sign-in…</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Securing your Financial Flow Pro session.
        </p>
      </div>
    </div>
  );
}

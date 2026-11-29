import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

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
      navigate("/login");
      return;
    }

    api.post("/auth/google/exchange", { code: token }).then(({ data }) => completeTokenLogin(data.token))
      .then(() => {
        toast.success("Google login successful");
        navigate("/dashboard");
      })
      .catch(() => {
        toast.error("Google login failed. Please try again.");
        navigate("/login");
      });
  }, [navigate, completeTokenLogin]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]" data-testid="google-callback-page">
      <p className="text-stone-600" data-testid="google-callback-status-text">Finalizing Google sign-in…</p>
    </div>
  );
}

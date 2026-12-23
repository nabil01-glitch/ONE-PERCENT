import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Brand } from "@/components/forma/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { z } from "zod";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ invite: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Sign in — ONE PERCENT" },
      { name: "description", content: "Your personal training and coaching workspace." },
      { property: "og:title", content: "Sign in — ONE PERCENT" },
      { property: "og:description", content: "Your personal training and coaching workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const { invite } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function enter() {
    queryClient.clear();
    await navigate({ to: "/dashboard", search: invite ? { invite } : {} });
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "forgot") {
        const result = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (result.error) throw result.error;
        setMessage("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: `${window.location.origin}/auth${invite ? `?invite=${encodeURIComponent(invite)}` : ""}`,
          },
        });
        if (result.error) throw result.error;
        if (result.data.session) await enter();
        else
          setMessage("Check your email to confirm your account. Then sign in to choose your role.");
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        await enter();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth${invite ? `?invite=${encodeURIComponent(invite)}` : ""}`,
      });
      if (result.error) throw result.error;
      if (!result.redirected) await enter();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-background px-4 py-8 text-foreground sm:py-14">
      <div className="mx-auto max-w-5xl">
        <Brand />
        <div className="mt-12 grid items-center gap-12 md:grid-cols-2">
          <section className="hidden md:block">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Performance, compounded
            </p>
            <h1 className="mt-5 text-6xl font-semibold leading-[1.05] tracking-[-0.06em]">
              One small step.
              <br />
              Every single day<span className="text-primary">.</span>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">
              Personal training. Intentional recovery. Coaching that meets you where you are.
            </p>
            <div className="mt-8 h-1 w-16 rounded-full bg-primary" />
          </section>
          <section className="card-sheen mx-auto w-full max-w-md rounded-2xl border border-border p-6 sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
              Your ONE PERCENT
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em]">
              {mode === "signup"
                ? "Start your next chapter."
                : mode === "forgot"
                  ? "Reset your password."
                  : "Welcome back."}
            </h1>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              {invite
                ? "You have a coach invitation. Sign in or create an account to join."
                : "Sign in to your personal performance workspace."}
            </p>
            {mode !== "forgot" && (
              <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-background/60 p-1">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => {
                      setMode(m);
                      setError("");
                      setMessage("");
                    }}
                    className={cn(
                      "h-10 rounded-lg text-xs font-semibold",
                      mode === m ? "bg-secondary text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {m === "login" ? "Login" : "Sign up"}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "signup" && (
                <div>
                  <label htmlFor="auth-name" className="mb-2 block text-xs font-medium">
                    Full name
                  </label>
                  <Input
                    id="auth-name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={120}
                    className="h-12 rounded-xl bg-background/50"
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email" className="mb-2 block text-xs font-medium">
                  Email address
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 rounded-xl bg-background/50"
                />
              </div>
              {mode !== "forgot" && (
                <div>
                  <label htmlFor="auth-password" className="mb-2 block text-xs font-medium">
                    Password
                  </label>
                  <Input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="h-12 rounded-xl bg-background/50"
                  />
                </div>
              )}
              {error && (
                <p role="alert" className="text-xs leading-5 text-destructive">
                  {error}
                </p>
              )}
              {message && (
                <p
                  role="status"
                  className="rounded-xl bg-primary/10 p-3 text-xs leading-6 text-primary"
                >
                  <Mail className="mb-2 size-4" />
                  {message}
                </p>
              )}
              <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl font-bold">
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                {mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}
              </Button>
            </form>
            <button
              type="button"
              onClick={() => {
                setMode(mode === "forgot" ? "login" : "forgot");
                setError("");
                setMessage("");
              }}
              className="mt-4 text-xs text-muted-foreground"
            >
              {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
            </button>
            {mode !== "forgot" && (
              <>
                <div className="my-6 flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  OR CONTINUE WITH
                  <span className="h-px flex-1 bg-border" />
                </div>
                <div className="space-y-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => social("google")}
                    className="h-12 w-full gap-2.5 rounded-xl border-[#8E918F] bg-[#131314] px-3 text-sm font-medium text-[#E3E3E3] hover:bg-[#131314] hover:text-[#E3E3E3]"
                  >
                    <GoogleMark />
                    Continue with Google
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => social("lovable")}
                    className="h-12 w-full rounded-xl"
                  >
                    <LovableMark className="size-[18px]" />
                    Continue with Lovable
                  </Button>
                </div>
                <Link
                  to="/dashboard"
                  search={invite ? { invite } : {}}
                  className="mt-5 block text-center text-xs text-muted-foreground"
                >
                  Already signed in? Open your workspace
                </Link>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

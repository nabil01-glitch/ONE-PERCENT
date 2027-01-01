import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { assertPortalRole } from "@/lib/client-access";
import { Brand } from "./primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PortalLogin({ portal }: { portal: "client" | "coach" }) {
  const coach = portal === "coach";
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  async function requestReset(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) throw result.error;
      setResetSent(true);
    } catch {
      setError("We couldn’t request a reset email. Please try again later.");
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    await qc.cancelQueries();
    qc.clear();
    try {
      const login = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (login.error || !login.data.user)
        throw new Error(
          coach
            ? "Email or password is incorrect."
            : "Email or Personal Access Code is incorrect. Contact your coach if you need a new code.",
        );
      const role = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", login.data.user.id)
        .maybeSingle();
      try {
        assertPortalRole(role.error ? null : role.data?.role, portal);
      } catch {
        await qc.cancelQueries();
        qc.clear();
        await supabase.auth.signOut();
        throw new Error("Unauthorized");
      }
      await navigate({ to: "/dashboard", search: {}, replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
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
              {coach ? "Coach workspace" : "Your ONE PERCENT"}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em]">
              {coach ? (recovering ? "Reset your password." : "Coach sign in.") : "Welcome back."}
            </h1>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              {coach
                ? recovering
                  ? "Enter your Coach email to request a secure password reset link."
                  : "Sign in to manage your private coaching workspace."
                : "Your personal performance journey continues here."}
            </p>
            {resetSent ? (
              <p role="status" className="mt-6 text-sm leading-6 text-primary">
                If an account exists for that email, you’ll receive a password reset link. Check
                your inbox and spam folder.
              </p>
            ) : (
              <form onSubmit={recovering ? requestReset : submit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="portal-email" className="mb-2 block text-xs font-medium">
                    Email
                  </label>
                  <Input
                    id="portal-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl bg-background/50"
                  />
                </div>
                {!recovering && (
                  <div>
                    <label htmlFor="portal-password" className="mb-2 block text-xs font-medium">
                      {coach ? "Password" : "Personal Access Code"}
                    </label>
                    <Input
                      id="portal-password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl bg-background/50"
                    />
                  </div>
                )}
                {error && (
                  <p role="alert" className="text-xs leading-5 text-destructive">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl font-bold">
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )}
                  {recovering
                    ? busy
                      ? "Sending…"
                      : "Send reset email"
                    : coach
                      ? "Sign in"
                      : "Enter Coaching Portal"}
                </Button>
              </form>
            )}
            {coach && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setRecovering(!recovering);
                  setResetSent(false);
                  setError("");
                  setPassword("");
                }}
                className="mt-4 block w-full rounded-lg py-2 text-center text-xs text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {recovering ? "Back to Coach sign in" : "Forgot password?"}
              </button>
            )}
            <p className="mt-5 text-center text-[11px] text-muted-foreground">
              {coach ? (
                <Link to="/" className="underline-offset-4 hover:text-primary hover:underline">
                  Not a coach? Enter the client portal
                </Link>
              ) : (
                <Link
                  to="/coach-login"
                  className="underline-offset-4 hover:text-primary hover:underline"
                >
                  Coach? Sign in to your workspace
                </Link>
              )}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "./primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPassword() {
  const qc = useQueryClient();
  const [valid, setValid] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    async function verifyRecovery() {
      try {
        const result = await supabase.auth.getUser();
        if (active) setValid(!result.error && !!result.data.user);
      } catch {
        if (active) setValid(false);
      } finally {
        if (active) setChecking(false);
      }
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Do not call async auth methods inside the auth listener's lock.
      if (event === "PASSWORD_RECOVERY") void Promise.resolve().then(verifyRecovery);
      if (event === "SIGNED_OUT" && active) setValid(false);
    });
    if (hash.get("type") === "recovery" && !hash.has("error")) void verifyRecovery();
    else setChecking(false);
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await supabase.auth.updateUser({ password });
      if (result.error) throw result.error;
      setPassword("");
      setConfirm("");
      setSaved(true);
      await qc.cancelQueries();
      qc.clear();
      await supabase.auth.signOut();
    } catch {
      setError(
        "Your password couldn’t be updated. Try again, or request a new reset link if this one has expired.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10 text-foreground">
      <div className="mx-auto max-w-md">
        <Brand />
        <section className="card-sheen mt-12 rounded-2xl border border-border p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Set a new password.</h1>
          {saved ? (
            <p role="status" className="mt-5 text-sm leading-6 text-primary">
              Your password has been updated. Sign in with your new password.
            </p>
          ) : checking ? (
            <p role="status" className="mt-5 text-xs text-muted-foreground">
              Checking your reset link…
            </p>
          ) : valid ? (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <p className="text-xs leading-6 text-muted-foreground">
                Choose a unique password with at least 8 characters.
              </p>
              <label className="block text-xs" htmlFor="new-password">
                New password
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label className="block text-xs" htmlFor="confirm-password">
                Confirm password
              </label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              {error && (
                <p role="alert" className="text-xs leading-6 text-destructive">
                  {error}
                </p>
              )}
              <Button disabled={busy} className="w-full" type="submit">
                {busy ? "Updating…" : "Update password"}
              </Button>
            </form>
          ) : (
            <p role="status" className="mt-5 text-xs leading-6 text-muted-foreground">
              This reset link is missing, invalid, or expired. Go back to Coach sign in and choose
              Forgot password? to request a new email.
            </p>
          )}
          <Link to="/coach-login" className="mt-6 block text-xs text-primary">
            Back to Coach sign in
          </Link>
        </section>
      </div>
    </div>
  );
}

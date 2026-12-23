import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/forma/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — ONE PERCENT" },
      { name: "description", content: "Securely reset your ONE PERCENT password." },
      { property: "og:title", content: "Reset password — ONE PERCENT" },
      { property: "og:description", content: "Securely reset your ONE PERCENT password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery")
      setValid(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setValid(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    const result = await supabase.auth.updateUser({ password });
    if (result.error) setError(result.error.message);
    else setSaved(true);
    setBusy(false);
  }
  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-md">
        <Brand />
        <section className="card-sheen mt-12 rounded-2xl border border-border p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Set a new password.</h1>
          {saved ? (
            <p role="status" className="mt-5 text-sm text-primary">
              Your password has been updated.
            </p>
          ) : valid ? (
            <form onSubmit={submit} className="mt-6 space-y-4">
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
                <p role="alert" className="text-xs text-destructive">
                  {error}
                </p>
              )}
              <Button disabled={busy} className="w-full" type="submit">
                Update password
              </Button>
            </form>
          ) : (
            <p className="mt-5 text-xs leading-6 text-muted-foreground">
              Open the password recovery link from your email to set a new password.
            </p>
          )}
          <Link to="/auth" className="mt-6 block text-xs text-primary">
            Back to sign in
          </Link>
        </section>
      </div>
    </div>
  );
}

import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortalLogin } from "@/components/forma/portal-login";
import { ResetPassword } from "@/components/forma/reset-password";
const auth = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));
function show(ui: React.ReactNode) {
  return render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
}
beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, "", "/");
  auth.getUser.mockResolvedValue({ data: { user: { id: "verified-user" } }, error: null });
  auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  auth.updateUser.mockResolvedValue({ error: null });
  auth.signOut.mockResolvedValue({ error: null });
});
afterEach(cleanup);
describe("Coach password recovery", () => {
  it("requests a same-origin recovery email without requiring a password", async () => {
    show(<PortalLogin portal="coach" />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "coach@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset email" }));
    await waitFor(() =>
      expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("coach@example.com", {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("If an account exists");
  });
  it("does not offer password recovery on the client portal", () => {
    show(<PortalLogin portal="client" />);
    expect(screen.queryByRole("button", { name: "Forgot password?" })).not.toBeInTheDocument();
  });
  it("rejects a forged recovery hash without a verified session", async () => {
    window.history.replaceState({}, "", "/reset-password#type=recovery");
    auth.getUser.mockResolvedValue({ data: { user: null }, error: new Error("Invalid token") });
    show(<ResetPassword />);
    expect(await screen.findByText(/This reset link is missing/)).toBeVisible();
    expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("does not let an ordinary session reset a password without recovery intent", async () => {
    show(<ResetPassword />);
    expect(await screen.findByText(/This reset link is missing/)).toBeVisible();
    expect(auth.getUser).not.toHaveBeenCalled();
  });
  it("rejects mismatched passwords before updating credentials", async () => {
    window.history.replaceState({}, "", "/reset-password#type=recovery");
    show(<ResetPassword />);
    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "UniquePassword123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "DifferentPassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Passwords do not match");
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("updates only a verified recovery session and ends it after success", async () => {
    window.history.replaceState({}, "", "/reset-password#type=recovery");
    show(<ResetPassword />);
    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "UniquePassword123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "UniquePassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() =>
      expect(auth.updateUser).toHaveBeenCalledWith({ password: "UniquePassword123" }),
    );
    await waitFor(() => expect(auth.signOut).toHaveBeenCalledOnce());
    expect(screen.getByRole("status")).toHaveTextContent("Your password has been updated");
  });
});

import { describe, expect, it } from "vitest";
import {
  addClientSchema,
  assertPortalRole,
  generatePersonalAccessCode,
  welcomeMessage,
} from "@/lib/client-access";
describe("Private coaching access", () => {
  it("rejects clients from Coach access", () => {
    expect(() => assertPortalRole("client", "coach")).toThrow("Unauthorized");
  });
  it("rejects Coach accounts from the client login", () => {
    expect(() => assertPortalRole("coach", "client")).toThrow("Unauthorized");
  });
  it("rejects unassigned accounts", () => {
    expect(() => assertPortalRole(null, "client")).toThrow("Unauthorized");
  });
  it("accepts only the matching assigned role", () => {
    expect(() => assertPortalRole("coach", "coach")).not.toThrow();
    expect(() => assertPortalRole("client", "client")).not.toThrow();
  });
  it("generates eight-character codes containing both letters and numbers", () => {
    for (let i = 0; i < 100; i++) {
      const code = generatePersonalAccessCode();
      expect(code).toMatch(/^[A-Z0-9]{8}$/);
      expect(code).toMatch(/[A-Z]/);
      expect(code).toMatch(/[0-9]/);
    }
  });
  it("accepts client details without allowing a role field", () => {
    const data = addClientSchema.parse({
      fullName: "Alex Morgan",
      email: "ALEX@example.com",
      track: "Corporate Traveler",
      role: "coach",
    });
    expect(data.email).toBe("alex@example.com");
    expect(data).not.toHaveProperty("role");
  });
  it("includes the client credentials and login URL in the private welcome message", () => {
    const message = welcomeMessage(
      { fullName: "Alex", email: "alex@example.com", accessCode: "FIT4928K" },
      "https://example.com/",
    );
    expect(message).toContain("alex@example.com");
    expect(message).toContain("FIT4928K");
    expect(message).toContain("https://example.com/");
  });
});

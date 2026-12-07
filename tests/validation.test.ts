import { describe, expect, it } from "vitest";
import { loginInput, registrationInput, ticketInput, transitions } from "../src/lib/validation";
import { canManageTicketStatus } from "../src/lib/permissions";
describe("ticket rules", () => {
  it("rejects short titles and empty descriptions", () => { expect(ticketInput.safeParse({ title: "bad", description: "", priority: 2 }).success).toBe(false); });
  it("normalizes title and validates priority", () => { expect(ticketInput.parse({ title: "  Broken login  ", description: "Cannot reach my account after resetting the password.", priority: "3" })).toMatchObject({ title: "Broken login", priority: 3 }); });
  it("rejects unsupported priority", () => { expect(ticketInput.safeParse({ title: "A valid title", description: "A sufficiently complete description here.", priority: 4 }).success).toBe(false); });
  it("allows only deliberate status transitions", () => { expect(transitions.OPEN).toEqual(["IN_PROGRESS"]); expect(transitions.RESOLVED).toEqual(["OPEN"]); });
  it("allows administrators, but never members, to manage request status", () => {
    expect(canManageTicketStatus("ADMIN")).toBe(true);
    expect(canManageTicketStatus("MEMBER")).toBe(false);
  });
  it("normalizes registration email and enforces matching, long passwords", () => {
    expect(registrationInput.parse({ name: "  Alex Morgan ", email: " ALEX@example.test ", password: "A safe passphrase 2026", confirmPassword: "A safe passphrase 2026" })).toMatchObject({ name: "Alex Morgan", email: "alex@example.test" });
    expect(registrationInput.safeParse({ name: "Alex", email: "alex@example.test", password: "short", confirmPassword: "short" }).success).toBe(false);
    expect(registrationInput.safeParse({ name: "Alex", email: "alex@example.test", password: "A safe passphrase 2026", confirmPassword: "Different passphrase" }).success).toBe(false);
  });
  it("rejects malformed login emails", () => {
    expect(loginInput.safeParse({ email: "not-an-email", password: "anything" }).success).toBe(false);
  });
});

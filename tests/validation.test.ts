import { describe, expect, it } from "vitest";
import { ticketInput, transitions } from "../src/lib/validation";
describe("ticket rules", () => {
  it("rejects short titles and empty descriptions", () => { expect(ticketInput.safeParse({ title: "bad", description: "", priority: 2 }).success).toBe(false); });
  it("normalizes title and validates priority", () => { expect(ticketInput.parse({ title: "  Broken login  ", description: "Cannot reach my account after resetting the password.", priority: "3" })).toMatchObject({ title: "Broken login", priority: 3 }); });
  it("rejects unsupported priority", () => { expect(ticketInput.safeParse({ title: "A valid title", description: "A sufficiently complete description here.", priority: 4 }).success).toBe(false); });
  it("allows only deliberate status transitions", () => { expect(transitions.OPEN).toEqual(["IN_PROGRESS"]); expect(transitions.RESOLVED).toEqual(["OPEN"]); });
});

import { describe, expect, it } from "vitest";
import { lastMonths, summarizeMonth } from "@/lib/finance";

describe("Financiero", () => {
  const tx = [
    { type: "ingreso", amount: 80000, date: "2026-11-03", category: "Reparación" },
    { type: "ingreso", amount: "20000", date: "2026-11-15", category: "Seña" },
    { type: "egreso", amount: 30000, date: "2026-11-20", category: "Repuestos" },
    { type: "ingreso", amount: 99999, date: "2026-10-31", category: "Reparación" },
  ];

  it("monthly balance is income minus expenses of that month only", () => {
    const s = summarizeMonth(tx, "2026-11");
    expect(s.income).toBe(100000);
    expect(s.expense).toBe(30000);
    expect(s.balance).toBe(70000);
  });

  it("subtracts the internal cost of parts used that month from the net result", () => {
    const s = summarizeMonth(tx, "2026-11", [
      { quantity: 2, unit_cost: 15000, used_on: "2026-11-10" },
      { quantity: "1", unit_cost: "5000", used_on: "2026-11-12" },
      { quantity: 1, unit_cost: 99999, used_on: "2026-10-31" },
    ]);
    expect(s.income).toBe(100000);
    expect(s.expense).toBe(30000);
    expect(s.partsCost).toBe(35000);
    expect(s.balance).toBe(70000);
    expect(s.net).toBe(35000);
  });

  it("lists the last months newest first, crossing the year", () => {
    expect(lastMonths(3, "2026-01")).toEqual(["2026-01", "2025-12", "2025-11"]);
  });
});

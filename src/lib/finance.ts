export type MoneyTx = { type: string; amount: number | string; date: string; category: string };
export type PartCost = { quantity: number | string; unit_cost: number | string; used_on: string };

export function partLineCost(part: Pick<PartCost, "quantity" | "unit_cost">) {
  return (Number(part.quantity) || 0) * (Number(part.unit_cost) || 0);
}

export function partsTotal(parts: Pick<PartCost, "quantity" | "unit_cost">[]) {
  return parts.reduce((sum, part) => sum + partLineCost(part), 0);
}

export type MonthSummary = {
  income: number;
  expense: number;
  balance: number;
  partsCost: number;
  net: number;
  byCategory: { category: string; type: "ingreso" | "egreso"; total: number }[];
};

/** Income, expenses and internal part costs for one month ("YYYY-MM"), plus totals per category. */
export function summarizeMonth(tx: MoneyTx[], month: string, parts: PartCost[] = []): MonthSummary {
  const map = new Map<string, { category: string; type: "ingreso" | "egreso"; total: number }>();
  let income = 0;
  let expense = 0;
  for (const t of tx) {
    if (!t.date.startsWith(month)) continue;
    const amount = Number(t.amount) || 0;
    const type = t.type === "egreso" ? "egreso" : "ingreso";
    if (type === "ingreso") income += amount;
    else expense += amount;
    const key = `${type}:${t.category}`;
    const row = map.get(key) ?? { category: t.category, type, total: 0 };
    row.total += amount;
    map.set(key, row);
  }
  const balance = income - expense;
  const partsCost = partsTotal(parts.filter((part) => part.used_on.startsWith(month)));
  return { income, expense, balance, partsCost, net: balance - partsCost, byCategory: [...map.values()].sort((a, b) => b.total - a.total) };
}

/** The given month and the n-1 before it, newest first, as "YYYY-MM". */
export function lastMonths(n: number, from: string): string[] {
  const [y, m] = from.split("-").map(Number) as [number, number];
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export function monthLabel(month: string) {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return `${MONTHS[m - 1] ?? ""} ${y}`;
}

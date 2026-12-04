import { DEFAULT_SETTINGS, type SiteSettings } from "./site-settings";

/**
 * Warranty text printed on the service order. The owner edits it in
 * «Ajustes de la web»; an empty field falls back to the shipped default so the
 * PDF is never left without terms.
 */
export function resolveWarrantyTerms(terms?: string | null): string {
  const t = (terms ?? "").trim();
  return t.length > 0 ? t : DEFAULT_SETTINGS.warranty_terms;
}

/** Coverage line tied to the order's own warranty days. */
export function warrantyCoverageLine(days: number): string {
  const d = Number(days);
  if (!Number.isFinite(d) || d <= 0) return "Este trabajo no lleva garantía.";
  return `Cobertura: ${d} ${d === 1 ? "día" : "días"} desde la entrega del equipo.`;
}

/** Terms split into printable clauses (one per numbered line). */
export function warrantyClauses(terms: string): string[] {
  return terms
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

export type WarrantyInput = Pick<SiteSettings, "warranty_terms">;

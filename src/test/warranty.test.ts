import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";
import { resolveWarrantyTerms, warrantyClauses, warrantyCoverageLine } from "@/lib/warranty";

describe("Términos de garantía del comprobante", () => {
  it("the shipped default covers the repaired work, proof, third parties, moisture and data", () => {
    const t = DEFAULT_SETTINGS.warranty_terms;
    expect(t).toContain("La garantía cubre exclusivamente la pieza o el trabajo detallado");
    expect(t).toContain("presentar esta orden de servicio (comprobante)");
    expect(t).toContain("reparado por terceros");
    expect(t).toContain("humedad");
    expect(t).toContain("pérdida de fotos, contactos, archivos");
    expect(t).toContain("La seña no se devuelve");
  });

  it("an empty or blank field falls back to the default terms, never a blank PDF", () => {
    expect(resolveWarrantyTerms("")).toBe(DEFAULT_SETTINGS.warranty_terms);
    expect(resolveWarrantyTerms("   \n ")).toBe(DEFAULT_SETTINGS.warranty_terms);
    expect(resolveWarrantyTerms(null)).toBe(DEFAULT_SETTINGS.warranty_terms);
    expect(resolveWarrantyTerms(undefined)).toBe(DEFAULT_SETTINGS.warranty_terms);
  });

  it("keeps the owner's own wording when it is filled in", () => {
    expect(resolveWarrantyTerms("Garantía de 90 días solo en la pantalla.")).toBe("Garantía de 90 días solo en la pantalla.");
  });

  it("prints the order's own coverage days and says when there is none", () => {
    expect(warrantyCoverageLine(30)).toBe("Cobertura: 30 días desde la entrega del equipo.");
    expect(warrantyCoverageLine(1)).toBe("Cobertura: 1 día desde la entrega del equipo.");
    expect(warrantyCoverageLine(0)).toBe("Este trabajo no lleva garantía.");
    expect(warrantyCoverageLine(Number.NaN)).toBe("Este trabajo no lleva garantía.");
  });

  it("splits the terms into one printable clause per line", () => {
    expect(warrantyClauses("1) a\n2) b\n\n")).toEqual(["1) a", "2) b"]);
    expect(warrantyClauses(DEFAULT_SETTINGS.warranty_terms)).toHaveLength(10);
  });
});

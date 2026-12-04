import type { ReactNode } from "react";
import { LogoMark } from "@/components/site/logo";
import { BUSINESS, formatAddress } from "@/lib/business";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { resolveWarrantyTerms, warrantyClauses, warrantyCoverageLine } from "@/lib/warranty";

export function PrintSheet({ title, number, date, children }: { title: string; number: string; date: string; children: ReactNode }) {
  const s = useSiteSettings();
  return (
    <div className="rounded-xl border bg-card p-6 shadow-card md:p-10 print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
        <div className="flex items-center gap-3">
          <LogoMark className="h-12" />
          <div>
            <p className="font-display text-xl font-bold">{BUSINESS.name}</p>
            <p className="text-xs text-muted-foreground">{formatAddress(s)}</p>
            <p className="text-xs text-muted-foreground">WhatsApp {s.phone_display}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="eyebrow">{title}</p>
          <p className="font-mono text-2xl font-bold">N° {number}</p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
      </header>
      <div className="mt-6 space-y-6">{children}</div>
    </div>
  );
}

export function InfoGrid({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap font-medium">{v || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Signatures() {
  return (
    <div className="grid grid-cols-2 gap-10 pt-12 text-center text-xs text-muted-foreground">
      <div className="border-t pt-2">Firma del cliente</div>
      <div className="border-t pt-2">{BUSINESS.name}</div>
    </div>
  );
}

/** Warranty terms printed on the service order: editable in «Ajustes de la web». */
export function WarrantyTerms({ days }: { days: number }) {
  const s = useSiteSettings();
  const clauses = warrantyClauses(resolveWarrantyTerms(s.warranty_terms));
  return (
    <section className="rounded-lg border bg-surface p-4">
      <h3 className="text-sm font-semibold text-primary">Términos y condiciones de la garantía</h3>
      <p className="mt-1 text-xs font-medium">{warrantyCoverageLine(days)}</p>
      <ol className="mt-2 space-y-1 text-[11px] leading-snug text-muted-foreground">
        {clauses.map((c) => (
          <li key={c} className="whitespace-pre-wrap">
            {c}
          </li>
        ))}
      </ol>
    </section>
  );
}

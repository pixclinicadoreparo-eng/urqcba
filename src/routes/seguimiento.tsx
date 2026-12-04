import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SiteLayout } from "@/components/site/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { clientBalance, orderStatusLabel } from "@/lib/repair";
import { formatARS, formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/seguimiento")({
  head: () => ({
    meta: [
      { title: "Seguimiento de reparación — Urquiza Tech" },
      { name: "description", content: "Consultá el estado de tu equipo con el número de orden y tu teléfono." },
      { property: "og:title", content: "Seguimiento de reparación — Urquiza Tech" },
      { property: "og:description", content: "Consultá el estado de tu reparación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Seguimiento,
});

type Result = {
  number: number;
  status: string;
  device_type: string;
  brand: string | null;
  model: string | null;
  final_cost: number | null;
  deposit: number | null;
  warranty_days: number;
  received_at: string;
  updated_at: string;
};

function Seguimiento() {
  const [num, setNum] = useState("");
  const [phone, setPhone] = useState("");
  const [res, setRes] = useState<Result | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data } = await supabase.rpc("track_order", { _number: Number(num), _phone: phone });
    setRes((data?.[0] as Result | undefined) ?? null);
    setLoading(false);
  }
  const balance = res ? clientBalance(res) : null;
  return (
    <SiteLayout>
      <PageHeader eyebrow="Seguimiento" title="¿Cómo va tu reparación?">
        Ingresá el número de orden y el teléfono que dejaste al traer el equipo.
      </PageHeader>
      <div className="mx-auto max-w-xl px-4 py-12">
        <form onSubmit={submit} className="space-y-3 rounded-xl border bg-card p-6">
          <Input required inputMode="numeric" placeholder="Número de orden (ej: 1001)" value={num} onChange={(e) => setNum(e.target.value)} />
          <Input required placeholder="Tu teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button type="submit" variant="hero" className="w-full" disabled={loading}>{loading ? "Buscando…" : "Consultar"}</Button>
        </form>
        {res === null && <p className="mt-6 text-center text-muted-foreground">No encontramos una orden con esos datos.</p>}
        {res && (
          <div className="mt-6 rounded-xl border border-primary/50 bg-card p-6">
            <p className="font-mono text-sm text-muted-foreground">Orden #{res.number}</p>
            <p className="mt-2 text-2xl font-bold text-primary">{orderStatusLabel(res.status)}</p>
            <p className="mt-2 text-sm">{res.device_type} {res.brand} {res.model}</p>
            <p className="mt-1 text-xs text-muted-foreground">Actualizado: {formatDateTime(res.updated_at)}</p>

            <dl className="mt-5 space-y-2 border-t pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Precio final</dt>
                <dd className="font-mono font-medium">{res.final_cost != null ? formatARS(res.final_cost) : "A confirmar"}</dd>
              </div>
              {Number(res.deposit) > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Seña abonada</dt>
                  <dd className="font-mono font-medium">− {formatARS(res.deposit)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 border-t pt-2">
                <dt className="font-semibold">Saldo a abonar</dt>
                <dd className="font-mono text-lg font-bold text-primary">{balance != null ? formatARS(balance) : "A confirmar"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
                <dt>Garantía</dt>
                <dd>{res.warranty_days} días</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}

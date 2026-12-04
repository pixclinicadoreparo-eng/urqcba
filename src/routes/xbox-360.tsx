import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { PageHeader, SiteLayout } from "@/components/site/site-layout";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildGamesMessage } from "@/lib/cart";
import { whatsappLink } from "@/lib/business";
import { gamesQuery } from "@/lib/public-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/xbox-360")({
  head: () => ({
    meta: [
      { title: "Carga de juegos Xbox 360 — Urquiza Tech" },
      { name: "description", content: "Elegí tus juegos de Xbox 360 del catálogo y pedí la carga por WhatsApp en Córdoba." },
      { property: "og:title", content: "Carga de juegos Xbox 360 — Urquiza Tech" },
      { property: "og:description", content: "Catálogo de juegos para cargar en tu Xbox 360." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(gamesQuery),
  component: Xbox,
});

function Xbox() {
  const { data } = useSuspenseQuery(gamesQuery);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const list = data.filter((g) => g.title.toLowerCase().includes(q.toLowerCase()));
  const chosen = data.filter((g) => sel.includes(g.id));
  const gb = useMemo(() => chosen.reduce((s, g) => s + Number(g.size_gb ?? 0), 0), [chosen]);
  const toggle = (id: string) => setSel((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <SiteLayout>
      <PageHeader eyebrow="Xbox 360" title="Carga de juegos">
        Marcá los juegos que querés y envianos la lista por WhatsApp. Consultá si tu consola necesita preparación.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-12 pb-32 sm:px-6">
        <Input placeholder="Buscar juego…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((g) => {
            const on = sel.includes(g.id);
            return (
              <button key={g.id} onClick={() => toggle(g.id)} aria-pressed={on} className={cn("group overflow-hidden rounded-xl border bg-card text-left transition-colors", on && "border-primary ring-2 ring-primary")}>
                <span className="relative block aspect-[3/4] bg-muted">
                  {g.image_url ? (
                    <img src={g.image_url} alt={`Carátula de ${g.title}`} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center p-3 text-center font-display text-sm text-muted-foreground">{g.title}</span>
                  )}
                  <span className={cn("absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md border bg-background/80", on && "bg-primary text-primary-foreground")}>{on && <Check className="h-4 w-4" />}</span>
                </span>
                <span className="block p-3">
                  <span className="block truncate text-sm font-medium">{g.title}</span>
                  <span className="font-mono text-xs text-muted-foreground">{g.genre}{g.size_gb ? ` · ${g.size_gb} GB` : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {chosen.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-surface/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 pr-16">
            <span className="text-sm">{chosen.length} juego(s) · ~{gb.toFixed(1)} GB</span>
            <Button asChild variant="whatsapp">
              <a href={whatsappLink(buildGamesMessage(chosen.map((g) => g.title), gb))} target="_blank" rel="noreferrer"><WhatsAppIcon /> Pedir por WhatsApp</a>
            </Button>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}

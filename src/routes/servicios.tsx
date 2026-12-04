import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader, SiteLayout } from "@/components/site/site-layout";
import { SERVICES } from "@/components/site/services-data";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { useWhatsapp } from "@/hooks/use-site-settings";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios — Urquiza Tech" },
      { name: "description", content: "Reparación de celulares, computadoras, TVs, consolas, lavarropas y electrónica en Villa Urquiza, Córdoba." },
      { property: "og:title", content: "Servicios — Urquiza Tech" },
      { property: "og:description", content: "Todo lo que reparamos en Urquiza Tech, Córdoba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Servicios,
});

function Servicios() {
  const wa = useWhatsapp();
  return (
    <SiteLayout>
      <PageHeader eyebrow="Servicios" title="Qué reparamos">
        Traé tu equipo, te hacemos el diagnóstico y te pasamos el presupuesto antes de reparar.
      </PageHeader>
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-16 sm:px-6 md:grid-cols-2">
        {SERVICES.map((s) => (
          <section key={s.slug} id={s.slug} className="scroll-mt-24 rounded-xl border bg-card p-6 shadow-card">
            <s.icon className="h-8 w-8 text-primary" />
            <h2 className="mt-4 text-2xl font-bold">{s.title}</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {s.jobs.map((j) => (
                <li key={j} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" /> {j}</li>
              ))}
            </ul>
            <Button asChild variant="whatsapp" size="sm" className="mt-6">
              <a href={wa(`¡Hola Urquiza Tech! Quiero consultar por ${s.title.toLowerCase()}.`)} target="_blank" rel="noreferrer">
                <WhatsAppIcon /> Consultar
              </a>
            </Button>
          </section>
        ))}
      </div>
    </SiteLayout>
  );
}

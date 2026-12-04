import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardCheck, MapPin, PackageCheck, Search, ShieldCheck, Wrench } from "lucide-react";
import heroImg from "@/assets/taller-reparacion.jpg";
import consoleImg from "@/assets/consola-juegos.jpg";
import { SiteLayout } from "@/components/site/site-layout";
import { SERVICES } from "@/components/site/services-data";
import { ProductCard } from "@/components/site/product-card";
import { ProductCarousel } from "@/components/site/product-carousel";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/public-queries";
import { useShopLocation, useSiteSettings, useWhatsapp } from "@/hooks/use-site-settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Urquiza Tech — Servicio técnico en Villa Urquiza, Córdoba" },
      {
        name: "description",
        content:
          "Reparamos celulares, computadoras, TVs, consolas Xbox y PlayStation, lavarropas y electrónica. Tienda online y carga de juegos Xbox 360.",
      },
      { property: "og:title", content: "Urquiza Tech — Servicio técnico en Córdoba" },
      {
        property: "og:description",
        content: "Celulares, computadoras, TVs, consolas, lavarropas y electrónica. Humberto Primo 4916, Villa Urquiza.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Home,
});

const STEPS = [
  { icon: PackageCheck, title: "Traé tu equipo", text: "Te damos una orden de servicio con número para seguirla." },
  { icon: Search, title: "Diagnóstico", text: "Revisamos el equipo y te pasamos el presupuesto." },
  { icon: Wrench, title: "Reparación", text: "Con tu aprobación, lo reparamos." },
  { icon: ClipboardCheck, title: "Retirá", text: "Te avisamos por WhatsApp cuando está listo." },
];

function Home() {
  const wa = useWhatsapp();
  const s = useSiteSettings();
  const loc = useShopLocation();
  const { data: products } = useSuspenseQuery(productsQuery);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const shown = featured.length ? featured : products.slice(0, 4);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b">
        <img src={heroImg} alt="Mesa de trabajo de Urquiza Tech con un celular abierto y herramientas" width={1600} height={1008} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-hero" />
        <div className="absolute inset-0 -z-10 bg-fade-bottom" />
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 md:pb-32 md:pt-28">
          <p className="eyebrow animate-rise">Villa Urquiza · Córdoba</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] animate-rise sm:text-5xl md:text-7xl">
            {s.hero_title} <span className="text-gradient-brand">{s.hero_highlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground animate-rise">
            {s.hero_subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-rise">
            <Button asChild variant="hero" size="xl">
              <a href={wa("¡Hola Urquiza Tech! Quiero consultar por una reparación.")} target="_blank" rel="noreferrer">
                <WhatsAppIcon /> Consultar por WhatsApp
              </a>
            </Button>
            <Button asChild variant="surface" size="xl">
              <Link to="/seguimiento">
                <Search /> Seguir mi reparación
              </Link>
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Reparaciones con garantía</span>
            <a href={loc.directionsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-foreground"><MapPin className="h-4 w-4 text-primary" /> {loc.address}</a>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Qué reparamos</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">Un solo lugar para toda tu tecnología</h2>
          </div>
          <Button asChild variant="link" className="px-0">
            <Link to="/servicios">Ver todos los servicios <ArrowRight /></Link>
          </Button>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              to="/servicios"
              hash={s.slug}
              className="group rounded-xl border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/60"
            >
              <s.icon className="h-8 w-8 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.short}</p>
            </Link>
          ))}
          <Link to="/xbox-360" className="group relative overflow-hidden rounded-xl border border-primary/40 bg-card p-6 shadow-glow sm:col-span-2">
            <img src={consoleImg} alt="" width={1600} height={1008} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40 transition-opacity group-hover:opacity-55" />
            <div className="absolute inset-0 bg-gradient-hero" />
            <div className="relative">
              <p className="eyebrow">Nuevo</p>
              <h3 className="mt-2 text-2xl font-bold">Carga de juegos Xbox 360</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">Elegí tus juegos del catálogo y pedilos por WhatsApp.</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Ver catálogo <ArrowRight className="h-4 w-4" /></span>
            </div>
          </Link>
        </div>
      </section>

      {/* Cómo trabajamos */}
      <section className="border-y bg-circuit">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <p className="eyebrow">Cómo trabajamos</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">Simple y sin sorpresas</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl border bg-card/80 p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <s.icon className="h-7 w-7 text-primary" />
                  <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Tienda */}
      {shown.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Tienda online</p>
              <h2 className="mt-2 text-3xl font-bold md:text-4xl">Accesorios y productos</h2>
            </div>
            <Button asChild variant="link" className="px-0">
              <Link to="/tienda">Ver tienda <ArrowRight /></Link>
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-14 border-t pt-10">
            <ProductCarousel products={products} />
          </div>
        </section>
      )}

      {/* Ubicación */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="eyebrow">Dónde estamos</p>
            <h2 className="mt-2 text-3xl font-bold">Vení al local</h2>
            <p className="mt-4 text-muted-foreground">{loc.address}</p>
            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{s.hours.trim() || "Consultá horarios por WhatsApp antes de venir."}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="hero">
                <a href={loc.directionsUrl} target="_blank" rel="noreferrer"><MapPin /> Cómo llegar</a>
              </Button>
              <Button asChild variant="whatsapp">
                <a href={wa()} target="_blank" rel="noreferrer"><WhatsAppIcon /> WhatsApp</a>
              </Button>
            </div>
          </div>
          <iframe title="Mapa de Urquiza Tech" src={loc.embedUrl} className="h-72 w-full border-0 grayscale md:h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </SiteLayout>
  );
}

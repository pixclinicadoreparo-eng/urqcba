import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader, SiteLayout } from "@/components/site/site-layout";
import { ProductCard } from "@/components/site/product-card";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/public-queries";

export const Route = createFileRoute("/tienda")({
  head: () => ({
    meta: [
      { title: "Tienda online — Urquiza Tech" },
      { name: "description", content: "Accesorios y productos de tecnología. Armá tu pedido y envialo por WhatsApp." },
      { property: "og:title", content: "Tienda online — Urquiza Tech" },
      { property: "og:description", content: "Cargadores, cables, fundas, joysticks y más en Córdoba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Tienda,
});

function Tienda() {
  const { data } = useSuspenseQuery(productsQuery);
  const [cat, setCat] = useState("Todos");
  const cats = ["Todos", ...Array.from(new Set(data.map((p) => p.category)))];
  const list = cat === "Todos" ? data : data.filter((p) => p.category === cat);
  return (
    <SiteLayout>
      <PageHeader eyebrow="Tienda online" title="Accesorios y productos">
        Agregá productos al carrito y envianos el pedido por WhatsApp. Te confirmamos stock y forma de pago.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <Button key={c} size="sm" variant={c === cat ? "hero" : "surface"} onClick={() => setCat(c)}>{c}</Button>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </SiteLayout>
  );
}

import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { WhatsAppIcon } from "./whatsapp-icon";
import { useSiteSettings, useWhatsapp } from "@/hooks/use-site-settings";

export function SiteLayout({ children }: { children: ReactNode }) {
  const wa = useWhatsapp();
  const { announcement } = useSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      {announcement.trim() && (
        <div className="border-b bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground no-print">{announcement}</div>
      )}
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <a
        href={wa("¡Hola Urquiza Tech! Quiero hacer una consulta.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Escribinos por WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg animate-pulse-ring no-print"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b bg-circuit">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <p className="eyebrow animate-rise">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight animate-rise md:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-muted-foreground animate-rise">{children}</div>}
      </div>
    </section>
  );
}

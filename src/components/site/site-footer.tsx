import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { Logo } from "./logo";
import { useShopLocation, useSiteSettings, useWhatsapp } from "@/hooks/use-site-settings";

export function SiteFooter() {
  const wa = useWhatsapp();
  const s = useSiteSettings();
  const loc = useShopLocation();
  return (
    <footer className="border-t bg-surface no-print">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            {s.about}
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow">Visitanos</p>
          <a href={loc.directionsUrl} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-muted-foreground hover:text-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {loc.address}
          </a>
          <a href={wa()} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <Phone className="h-4 w-4 text-primary" /> {s.phone_display} (WhatsApp)
          </a>
          {s.hours.trim() && (
            <p className="flex items-start gap-2 whitespace-pre-line text-muted-foreground">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {s.hours}
            </p>
          )}
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow">Accesos</p>
          <div className="grid grid-cols-2 gap-2 text-muted-foreground">
            <Link to="/servicios" className="hover:text-foreground">Servicios</Link>
            <Link to="/tienda" className="hover:text-foreground">Tienda</Link>
            <Link to="/xbox-360" className="hover:text-foreground">Juegos Xbox 360</Link>
            <Link to="/seguimiento" className="hover:text-foreground">Seguimiento</Link>
            <Link to="/contacto" className="hover:text-foreground">Contacto</Link>
            <Link to="/admin" className="hover:text-foreground">Panel administrativo</Link>
          </div>
        </div>
      </div>
      <div className="border-t py-5 text-center font-mono text-xs text-muted-foreground">
        © {new Date().getFullYear()} {BUSINESS.name} · Córdoba, Argentina
      </div>
    </footer>
  );
}

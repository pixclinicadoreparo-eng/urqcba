import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Crosshair, MapPin, Save, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AdminPage, Field } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/site-settings";
import { formatAddress, mapsEmbedUrl } from "@/lib/business";
import { geocodeAddress } from "@/lib/geocode.functions";
import { MapPicker } from "@/components/admin/map-picker";

export const Route = createFileRoute("/_authenticated/admin/ajustes")({
  component: Settings,
});

function Settings() {
  const qc = useQueryClient();
  const current = useSiteSettings();
  const [f, setF] = useState<SiteSettings>(current);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof SiteSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.address_street.trim()) return void toast.error("Completá la calle y el número");
    const digits = f.whatsapp.replace(/\D/g, "");
    if (digits.length < 8) return void toast.error("Revisá el número de WhatsApp");
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .update({ ...f, map_zoom: Math.round(f.map_zoom), whatsapp: digits, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setSaving(false);
    if (error) return void toast.error("No se pudieron guardar los cambios");
    await qc.invalidateQueries({ queryKey: ["public", "settings"] });
    toast.success("Cambios guardados. Ya se ven en la web.");
  }

  return (
    <AdminPage title="Ajustes de la web" description="Lo que cambies acá se ve al instante en el sitio.">
      <form onSubmit={submit} className="space-y-6">
        <section className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Contacto</h2>
          <Field label="WhatsApp (solo números, con código de área)">
            <Input required value={f.whatsapp} onChange={set("whatsapp")} placeholder="3515415397" />
          </Field>
          <Field label="Teléfono como se muestra">
            <Input value={f.phone_display} onChange={set("phone_display")} placeholder="351 541-5397" />
          </Field>
          <Field label="Horario de atención" className="sm:col-span-2">
            <Textarea rows={3} value={f.hours} onChange={set("hours")} placeholder={"Lunes a viernes 9 a 13 y 16 a 20\nSábados 9 a 13"} />
          </Field>
        </section>

        <LocationSection f={f} setF={setF} set={set} />

        <section className="grid gap-4 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Aviso en la parte de arriba</h2>
          <Field label="Texto del aviso (dejalo vacío para no mostrar nada)">
            <Input value={f.announcement} onChange={set("announcement")} placeholder="Ej: Este sábado cerramos por feriado" />
          </Field>
        </section>

        <section className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Portada de inicio</h2>
          <Field label="Título"><Input value={f.hero_title} onChange={set("hero_title")} /></Field>
          <Field label="Título resaltado (en naranja)"><Input value={f.hero_highlight} onChange={set("hero_highlight")} /></Field>
          <Field label="Texto debajo del título" className="sm:col-span-2">
            <Textarea rows={3} value={f.hero_subtitle} onChange={set("hero_subtitle")} />
          </Field>
          <Field label="Descripción del negocio (pie de página)" className="sm:col-span-2">
            <Textarea rows={3} value={f.about} onChange={set("about")} />
          </Field>
        </section>

        <section className="grid gap-4 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Términos y condiciones de la garantía</h2>
          <p className="text-sm text-muted-foreground">
            Se imprimen al pie de la orden de servicio que recibe el cliente. Escribí una condición por línea; si lo dejás
            vacío se usa el texto sugerido.
          </p>
          <Field label="Texto de la garantía">
            <Textarea rows={14} value={f.warranty_terms} onChange={set("warranty_terms")} />
          </Field>
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setF((p) => ({ ...p, warranty_terms: DEFAULT_SETTINGS.warranty_terms }))}
            >
              Usar el texto sugerido
            </Button>
          </div>
        </section>

        <Button type="submit" variant="hero" disabled={saving}><Save /> {saving ? "Guardando…" : "Guardar cambios"}</Button>
      </form>
    </AdminPage>
  );
}

type SetField = (k: keyof SiteSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;

function LocationSection({ f, setF, set }: { f: SiteSettings; setF: React.Dispatch<React.SetStateAction<SiteSettings>>; set: SetField }) {
  const geocode = useServerFn(geocodeAddress);
  const [finding, setFinding] = useState(false);
  const pin = (lat: number, lng: number) => setF((p) => ({ ...p, map_lat: lat, map_lng: lng }));

  async function findAddress() {
    const address = `${formatAddress(f)}, Argentina`;
    if (!f.address_street.trim()) return void toast.error("Primero escribí la calle y el número");
    setFinding(true);
    try {
      const r = await geocode({ data: { address } });
      if (!r.ok) return void toast.error(r.error);
      setF((p) => ({ ...p, map_lat: r.lat, map_lng: r.lng, map_zoom: Math.max(p.map_zoom, 17) }));
      toast.success("Listo, ajustá el pin si hace falta");
    } catch {
      toast.error("No se pudo buscar la dirección. Probá de nuevo.");
    } finally {
      setFinding(false);
    }
  }

  const hasPin = f.map_lat !== null && f.map_lng !== null;

  return (
    <section className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-3">
      <div className="sm:col-span-3">
        <h2 className="font-semibold">Dirección y mapa</h2>
        <p className="mt-1 text-sm text-muted-foreground">Se muestra en el inicio, en contacto, al pie de la web y en los comprobantes.</p>
      </div>
      <Field label="Calle y número"><Input required value={f.address_street} onChange={set("address_street")} placeholder="Humberto Primo 4916" /></Field>
      <Field label="Barrio"><Input value={f.address_neighborhood} onChange={set("address_neighborhood")} placeholder="Villa Urquiza" /></Field>
      <Field label="Ciudad y provincia"><Input value={f.address_city} onChange={set("address_city")} placeholder="Córdoba, Córdoba" /></Field>

      <div className="space-y-3 sm:col-span-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="surface" onClick={findAddress} disabled={finding}>
            <Crosshair /> {finding ? "Buscando…" : "Ubicar la dirección en el mapa"}
          </Button>
          {hasPin && (
            <Button type="button" variant="ghost" onClick={() => setF((p) => ({ ...p, map_lat: null, map_lng: null }))}>
              <X /> Quitar el pin
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">Escribí la dirección arriba y tocá «Ubicar la dirección en el mapa». Después arrastrá el pin hasta la puerta del local (o tocá el mapa donde quieras ponerlo).</p>
        <MapPicker
          lat={f.map_lat}
          lng={f.map_lng}
          zoom={f.map_zoom}
          onPick={pin}
          onZoom={(z) => setF((p) => ({ ...p, map_zoom: z }))}
        />
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          {hasPin
            ? `Pin marcado en ${f.map_lat?.toFixed(6)}, ${f.map_lng?.toFixed(6)}`
            : "Sin pin: el mapa de la web busca la dirección escrita arriba."}
        </p>
      </div>

      <div className="space-y-2 sm:col-span-3">
        <p className="text-sm font-medium">Así se va a ver en la web</p>
        <iframe title="Vista previa del mapa" src={mapsEmbedUrl(f)} className="h-64 w-full rounded-lg border-0 grayscale" loading="lazy" />
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-3">Acordate de tocar «Guardar cambios» abajo para que se publique.</p>
    </section>
  );
}

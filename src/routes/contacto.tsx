import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, SiteLayout } from "@/components/site/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useShopLocation, useSiteSettings } from "@/hooks/use-site-settings";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: "Contacto — Urquiza Tech" },
      { name: "description", content: "Escribinos o visitanos en Humberto Primo 4916, Villa Urquiza, Córdoba." },
      { property: "og:title", content: "Contacto — Urquiza Tech" },
      { property: "og:description", content: "Contactá a Urquiza Tech en Córdoba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contacto,
});

function Contacto() {
  const s = useSiteSettings();
  const loc = useShopLocation();
  const [f, setF] = useState({ name: "", phone: "", device: "", message: "" });
  const [sending, setSending] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from("contact_messages").insert(f);
    setSending(false);
    if (error) {
      toast.error("No se pudo enviar. Probá por WhatsApp.");
      return;
    }
    toast.success("¡Mensaje enviado! Te respondemos a la brevedad.");
    setF({ name: "", phone: "", device: "", message: "" });
  }
  return (
    <SiteLayout>
      <PageHeader eyebrow="Contacto" title="Hablemos">
        {loc.address} · WhatsApp {s.phone_display}{s.hours.trim() ? ` · ${s.hours}` : ""}
      </PageHeader>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2">
        <form onSubmit={submit} className="space-y-3 rounded-xl border bg-card p-6">
          <Input required maxLength={120} placeholder="Nombre" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input placeholder="Teléfono" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <Input placeholder="Equipo (ej: Samsung A32, PS4…)" value={f.device} onChange={(e) => setF({ ...f, device: e.target.value })} />
          <Textarea required maxLength={2000} rows={5} placeholder="Contanos qué le pasa" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <Button type="submit" variant="hero" className="w-full" disabled={sending}>{sending ? "Enviando…" : "Enviar mensaje"}</Button>
        </form>
        <iframe title="Mapa" src={loc.embedUrl} className="h-80 w-full rounded-xl border-0 grayscale md:h-full" loading="lazy" />
      </div>
    </SiteLayout>
  );
}

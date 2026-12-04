import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, ClipboardList, Pencil, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { InfoGrid, PrintSheet } from "@/components/admin/print-sheet";
import { QuoteForm, quoteItems } from "@/components/admin/quote-form";
import { AdminPage, StatusBadge, selectClass } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { QuoteWithClient } from "@/lib/admin-queries";
import { toArgWhatsapp, whatsappLink } from "@/lib/business";
import { formatARS, formatDate } from "@/lib/format";
import { QUOTE_STATUSES, quoteStatusLabel, quoteStatusTone } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/presupuestos/$id")({
  component: QuoteDetail,
});

function QuoteDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [converting, setConverting] = useState(false);

  const { data: q, isLoading } = useQuery({
    queryKey: ["admin", "quote", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("quotes").select("*, clients(id, name, phone)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as QuoteWithClient | null;
    },
  });
  const { data: linkedOrder } = useQuery({
    queryKey: ["admin", "quote-order", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("service_orders").select("id, number").eq("quote_id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return null;
  if (!q) return <AdminPage title="Presupuesto no encontrado"><Link to="/admin/presupuestos" className="text-primary">Volver</Link></AdminPage>;

  const items = quoteItems(q);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const eq = `${q.device_type} ${q.brand ?? ""} ${q.model ?? ""}`.replace(/\s+/g, " ").trim();
  const phone = q.clients?.phone ? toArgWhatsapp(q.clients.phone) : "";
  const message = [
    `¡Hola ${q.clients?.name?.split(" ")[0] ?? ""}! Te pasamos el presupuesto P-${q.number} de Urquiza Tech para tu ${eq}:`,
    "",
    ...items.map((i) => `• ${i.qty} x ${i.description} — ${formatARS(i.qty * i.price)}`),
    "",
    `Total: ${formatARS(q.total)}`,
    q.valid_until ? `Válido hasta el ${formatDate(q.valid_until)}.` : "",
    "¿Querés que avancemos con la reparación?",
  ].filter(Boolean).join("\n");

  async function changeStatus(status: string) {
    const { error } = await supabase.from("quotes").update({ status }).eq("id", id);
    if (error) return void toast.error("No se pudo cambiar el estado");
    toast.success(`Estado: ${quoteStatusLabel(status)}`);
    refresh();
  }

  async function remove() {
    if (!confirm(`¿Eliminar el presupuesto P-${q!.number}? No se puede deshacer.`)) return;
    const { error } = await supabase.from("quotes").delete().eq("id", id);
    if (error) return void toast.error("No se pudo eliminar");
    refresh();
    navigate({ to: "/admin/presupuestos" });
  }

  async function toOrder() {
    if (!q!.client_id) return void toast.error("Asigná un cliente al presupuesto (Editar) antes de pasarlo a orden.");
    setConverting(true);
    const { data, error } = await supabase
      .from("service_orders")
      .insert({
        client_id: q!.client_id,
        quote_id: q!.id,
        device_type: q!.device_type,
        brand: q!.brand,
        model: q!.model,
        problem: q!.problem || `Según presupuesto P-${q!.number}`,
        estimated_cost: Number(q!.total),
        notes: q!.notes,
      })
      .select("id, number")
      .single();
    if (error) {
      setConverting(false);
      return void toast.error("No se pudo crear la orden");
    }
    if (q!.status !== "aprobado") await supabase.from("quotes").update({ status: "aprobado" }).eq("id", id);
    refresh();
    toast.success(`Orden #${data.number} creada desde el presupuesto`);
    navigate({ to: "/admin/ordenes/$id", params: { id: data.id } });
  }

  return (
    <AdminPage title={`Presupuesto P-${q.number}`} actions={<Button asChild variant="ghost"><Link to="/admin/presupuestos"><ArrowLeft /> Presupuestos</Link></Button>}>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-surface p-3 no-print">
        <select className={`${selectClass} w-auto`} value={q.status} onChange={(e) => changeStatus(e.target.value)} aria-label="Estado">
          {QUOTE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Button variant="surface" size="sm" onClick={() => setEditing(true)}><Pencil /> Editar</Button>
        {linkedOrder ? (
          <Button asChild variant="surface" size="sm"><Link to="/admin/ordenes/$id" params={{ id: linkedOrder.id }}><ClipboardList /> Ver orden #{linkedOrder.number}</Link></Button>
        ) : (
          <Button variant="hero" size="sm" onClick={toOrder} disabled={converting}><ClipboardList /> Pasar a orden de servicio</Button>
        )}
        {phone && (
          <Button asChild variant="whatsapp" size="sm">
            <a href={whatsappLink(message, phone)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Enviar por WhatsApp</a>
          </Button>
        )}
        <Button variant="surface" size="sm" onClick={() => window.print()}><Printer /> Imprimir</Button>
        <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={remove}><Trash2 /> Eliminar</Button>
      </div>

      <PrintSheet title="Presupuesto" number={`P-${q.number}`} date={`Fecha: ${formatDate(q.created_at)}`}>
        <div className="no-print"><StatusBadge tone={quoteStatusTone(q.status)}>{quoteStatusLabel(q.status)}</StatusBadge></div>
        <section>
          <h3 className="mb-3 text-sm font-semibold text-primary">Cliente y equipo</h3>
          <InfoGrid
            rows={[
              ["Cliente", q.clients?.name],
              ["Teléfono", q.clients?.phone],
              ["Equipo", eq],
              ["Falla / trabajo", q.problem],
            ]}
          />
        </section>
        <section>
          <h3 className="mb-3 text-sm font-semibold text-primary">Detalle</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-2 font-medium">Descripción</th>
                <th className="py-2 text-right font-medium">Cant.</th>
                <th className="py-2 text-right font-medium">Precio</th>
                <th className="py-2 text-right font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i, n) => (
                <tr key={n} className="border-b">
                  <td className="py-2">{i.description}</td>
                  <td className="py-2 text-right font-mono">{i.qty}</td>
                  <td className="py-2 text-right font-mono">{formatARS(i.price)}</td>
                  <td className="py-2 text-right font-mono">{formatARS(i.qty * i.price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-3 text-right font-semibold">Total</td>
                <td className="pt-3 text-right font-display text-xl font-bold">{formatARS(q.total)}</td>
              </tr>
            </tfoot>
          </table>
        </section>
        {q.notes && <p className="whitespace-pre-wrap text-sm">{q.notes}</p>}
        <p className="text-xs text-muted-foreground">
          {q.valid_until ? `Presupuesto válido hasta el ${formatDate(q.valid_until)}. ` : ""}Los precios pueden variar según disponibilidad de repuestos.
        </p>
      </PrintSheet>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Editar presupuesto P-{q.number}</DialogTitle></DialogHeader>
          <QuoteForm initial={q} onSaved={() => { refresh(); setEditing(false); toast.success("Presupuesto actualizado"); }} />
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

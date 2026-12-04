import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Banknote, Pencil, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { OrderForm } from "@/components/admin/order-form";
import { OrderParts } from "@/components/admin/order-parts";
import { InfoGrid, PrintSheet, Signatures, WarrantyTerms } from "@/components/admin/print-sheet";
import { AdminPage, Field, StatusBadge, selectClass } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { OrderWithClient } from "@/lib/admin-queries";
import { toArgWhatsapp, whatsappLink } from "@/lib/business";
import { formatARS, formatDate, formatDateTime } from "@/lib/format";
import { ORDER_STATUSES, PAYMENT_METHODS, clientBalance, orderBalance, orderStatusLabel, orderStatusTone } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/ordenes/$id")({
  component: OrderDetail,
});

function statusMessage(o: OrderWithClient) {
  const eq = `${o.device_type} ${o.brand ?? ""} ${o.model ?? ""}`.replace(/\s+/g, " ").trim();
  const name = o.clients?.name?.split(" ")[0] ?? "";
  const balance = clientBalance(o);
  const money =
    balance != null
      ? ` Precio final: ${formatARS(o.final_cost)}${Number(o.deposit) > 0 ? `, seña abonada: ${formatARS(o.deposit)}` : ""}. Saldo a abonar: ${formatARS(balance)}.`
      : "";
  if (o.status === "listo")
    return `¡Hola ${name}! Te escribimos de Urquiza Tech: tu ${eq} (orden #${o.number}) ya está listo para retirar.${money} ¡Te esperamos en Humberto Primo 4916!`;
  return `¡Hola ${name}! Te escribimos de Urquiza Tech por tu ${eq} (orden #${o.number}). Estado: ${orderStatusLabel(o.status)}.${money}`;
}

function OrderDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);

  const { data: o, isLoading } = useQuery({
    queryKey: ["admin", "order", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("service_orders").select("*, clients(id, name, phone)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as OrderWithClient | null;
    },
  });
  const { data: payments = [] } = useQuery({
    queryKey: ["admin", "order-payments", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("transactions").select("*").eq("service_order_id", id).order("date");
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return null;
  if (!o) return <AdminPage title="Orden no encontrada"><Link to="/admin/ordenes" className="text-primary">Volver</Link></AdminPage>;

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });

  async function changeStatus(status: string) {
    const { error } = await supabase
      .from("service_orders")
      .update({ status, ...(status === "entregado" ? { delivered_at: new Date().toISOString() } : {}) })
      .eq("id", id);
    if (error) toast.error("No se pudo cambiar el estado");
    else {
      toast.success(`Estado: ${orderStatusLabel(status)}`);
      refresh();
    }
  }

  async function remove() {
    if (!confirm(`¿Eliminar la orden #${o!.number}? No se puede deshacer.`)) return;
    const { error } = await supabase.from("service_orders").delete().eq("id", id);
    if (error) return void toast.error("No se pudo eliminar");
    refresh();
    navigate({ to: "/admin/ordenes" });
  }

  const paid = payments.filter((p) => p.type === "ingreso").reduce((s, p) => s + Number(p.amount), 0);
  const balance = clientBalance(o);
  const phone = o.clients?.phone ? toArgWhatsapp(o.clients.phone) : "";

  return (
    <AdminPage
      title={`Orden #${o.number}`}
      actions={
        <Button asChild variant="ghost"><Link to="/admin/ordenes"><ArrowLeft /> Órdenes</Link></Button>
      }
    >
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-surface p-3 no-print">
        <select className={`${selectClass} w-auto`} value={o.status} onChange={(e) => changeStatus(e.target.value)}>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Button variant="surface" size="sm" onClick={() => setEditing(true)}><Pencil /> Editar</Button>
        <Button variant="surface" size="sm" onClick={() => setPaying(true)}><Banknote /> Registrar cobro</Button>
        {phone && (
          <Button asChild variant="whatsapp" size="sm">
            <a href={whatsappLink(statusMessage(o), phone)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Avisar al cliente</a>
          </Button>
        )}
        <Button variant="surface" size="sm" onClick={() => window.print()}><Printer /> Imprimir</Button>
        <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={remove}><Trash2 /> Eliminar</Button>
      </div>

      <PrintSheet title="Orden de servicio" number={String(o.number)} date={`Ingreso: ${formatDateTime(o.received_at)}`}>
        <div className="flex items-center gap-3">
          <StatusBadge tone={orderStatusTone(o.status)}>{orderStatusLabel(o.status)}</StatusBadge>
          {o.delivered_at && <span className="text-xs text-muted-foreground">Entregado: {formatDateTime(o.delivered_at)}</span>}
        </div>
        <section>
          <h3 className="mb-3 text-sm font-semibold text-primary">Cliente</h3>
          <InfoGrid rows={[["Nombre", o.clients?.name], ["Teléfono", o.clients?.phone]]} />
        </section>
        <section>
          <h3 className="mb-3 text-sm font-semibold text-primary">Equipo</h3>
          <InfoGrid
            rows={[
              ["Tipo", o.device_type],
              ["Marca / Modelo", `${o.brand ?? ""} ${o.model ?? ""}`.trim()],
              ["N° de serie / IMEI", o.serial_number],
              ["Accesorios", o.accessories],
              ["Falla reportada", o.problem],
              ["Diagnóstico / trabajo", o.diagnosis],
            ]}
          />
        </section>
        <section className="no-print">
          <h3 className="mb-3 text-sm font-semibold text-primary">Importes</h3>
          <InfoGrid
            rows={[
              ["Costo estimado", o.estimated_cost != null ? formatARS(o.estimated_cost) : null],
              ["Costo final", o.final_cost != null ? formatARS(o.final_cost) : null],
              ["Seña", formatARS(o.deposit)],
              ["Saldo a abonar", formatARS(orderBalance(o))],
              ["Garantía", `${o.warranty_days} días`],
            ]}
          />
        </section>
        <section className="hidden print:block">
          <h3 className="mb-3 text-sm font-semibold text-primary">Importes</h3>
          <InfoGrid
            rows={[
              ["Precio final", o.final_cost != null ? formatARS(o.final_cost) : "A confirmar"],
              ["Seña", formatARS(o.deposit)],
              ["Saldo a abonar", balance != null ? formatARS(balance) : "A confirmar"],
              ["Garantía", `${o.warranty_days} días`],
            ]}
          />
          <p className="mt-3 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm font-semibold">
            {balance != null
              ? `Al retirar: ${formatARS(balance)} (precio final ${formatARS(o.final_cost)} menos seña ${formatARS(o.deposit)}).`
              : "Precio final a confirmar."}
          </p>
        </section>
        {o.notes && <p className="text-sm text-muted-foreground no-print">Notas internas: {o.notes}</p>}
        <p className="text-xs text-muted-foreground">
          Seguí el estado de tu equipo en la web, sección "Seguimiento", con el número de orden y tu teléfono.
        </p>
        <WarrantyTerms days={o.warranty_days} />
        <Signatures />
      </PrintSheet>

      <OrderParts orderId={o.id} />

      <section className="rounded-xl border bg-card p-4 no-print">
        <h3 className="font-semibold">Cobros registrados</h3>
        {payments.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Todavía no hay cobros para esta orden.</p>
        ) : (
          <ul className="mt-2 divide-y text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>{formatDate(p.date)} · {p.category} · {PAYMENT_METHODS.find((m) => m.value === p.method)?.label}</span>
                <span className="font-mono">{formatARS(p.amount)}</span>
              </li>
            ))}
            <li className="flex justify-between py-2 font-semibold"><span>Total cobrado</span><span className="font-mono">{formatARS(paid)}</span></li>
          </ul>
        )}
      </section>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Editar orden #{o.number}</DialogTitle></DialogHeader>
          <OrderForm initial={o} onSaved={() => { refresh(); setEditing(false); toast.success("Orden actualizada"); }} />
        </DialogContent>
      </Dialog>

      <PaymentDialog
        open={paying}
        onOpenChange={setPaying}
        defaultAmount={Math.max(0, Number(o.final_cost ?? o.estimated_cost ?? 0) - paid)}
        onSave={async (amount, method) => {
          const { error } = await supabase.from("transactions").insert({
            type: "ingreso",
            category: "Reparación",
            amount,
            method,
            description: `Cobro orden #${o.number} — ${o.clients?.name ?? ""}`,
            service_order_id: o.id,
          });
          if (error) return void toast.error("No se pudo registrar el cobro");
          toast.success("Cobro registrado en Financiero");
          setPaying(false);
          refresh();
        }}
      />
    </AdminPage>
  );
}

function PaymentDialog({ open, onOpenChange, defaultAmount, onSave }: { open: boolean; onOpenChange: (v: boolean) => void; defaultAmount: number; onSave: (amount: number, method: string) => void }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("efectivo");
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (v) setAmount(defaultAmount ? String(defaultAmount) : ""); }}>
      <DialogContent>
        <DialogHeader><DialogTitle>Registrar cobro</DialogTitle></DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(Number(amount), method);
          }}
        >
          <Field label="Monto ($)"><Input type="number" required min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Medio de pago">
            <select className={selectClass} value={method} onChange={(e) => setMethod(e.target.value)}>
              {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </Field>
          <Button type="submit" variant="hero" className="w-full">Guardar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

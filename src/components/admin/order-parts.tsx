import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useOrderParts } from "@/lib/admin-queries";
import { partLineCost, partsTotal } from "@/lib/finance";
import { formatARS, formatDate, todayISO } from "@/lib/format";
import { Field } from "./ui";

export function OrderParts({ orderId }: { orderId: string }) {
  const qc = useQueryClient();
  const { data: parts = [] } = useOrderParts(orderId);
  const [f, setF] = useState({ description: "", quantity: "1", unit_cost: "", used_on: todayISO() });
  const [saving, setSaving] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const quantity = Number(f.quantity);
    const unitCost = Number(f.unit_cost);
    if (!f.description.trim()) return void toast.error("Escribí el nombre del repuesto");
    if (!(quantity > 0)) return void toast.error("La cantidad debe ser mayor a cero");
    if (!(unitCost >= 0)) return void toast.error("Ingresá un costo válido");
    setSaving(true);
    const { error } = await supabase.from("service_order_parts").insert({
      service_order_id: orderId,
      description: f.description.trim(),
      quantity,
      unit_cost: unitCost,
      used_on: f.used_on,
    });
    setSaving(false);
    if (error) return void toast.error("No se pudo agregar el repuesto");
    setF({ description: "", quantity: "1", unit_cost: "", used_on: todayISO() });
    toast.success("Repuesto agregado");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  async function remove(id: string) {
    if (!confirm("¿Quitar este repuesto de la orden?")) return;
    const { error } = await supabase.from("service_order_parts").delete().eq("id", id);
    if (error) return void toast.error("No se pudo quitar el repuesto");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <section className="rounded-xl border bg-card p-4 no-print">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 font-semibold"><Package className="h-4 w-4 text-primary" /> Repuestos utilizados</h3>
          <p className="mt-1 text-xs text-muted-foreground">Costos internos: solo vos los ves. No salen en el comprobante del cliente.</p>
        </div>
        <div className="text-right">
          <span className="block text-xs text-muted-foreground">Costo total de repuestos</span>
          <strong className="font-mono text-lg">{formatARS(partsTotal(parts))}</strong>
        </div>
      </div>

      {parts.length > 0 && (
        <ul className="mt-4 divide-y border-y text-sm">
          {parts.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.description}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(p.used_on)} · {Number(p.quantity)} × {formatARS(p.unit_cost)}
                </p>
              </div>
              <span className="font-mono font-semibold">{formatARS(partLineCost(p))}</span>
              <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${p.description}`} onClick={() => remove(p.id)}><Trash2 /></Button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={add} className="mt-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_7rem_10rem_10rem_auto]">
        <Field label="Repuesto"><Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Pantalla, batería, flex…" /></Field>
        <Field label="Cantidad"><Input type="number" required min="0.01" step="0.01" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} /></Field>
        <Field label="Costo unitario ($)"><Input type="number" required min="0" step="0.01" value={f.unit_cost} onChange={(e) => setF({ ...f, unit_cost: e.target.value })} placeholder="0" /></Field>
        <Field label="Fecha"><Input type="date" required value={f.used_on} onChange={(e) => setF({ ...f, used_on: e.target.value })} /></Field>
        <Button type="submit" variant="surface" disabled={saving}><Plus /> {saving ? "Agregando…" : "Agregar"}</Button>
      </form>
    </section>
  );
}

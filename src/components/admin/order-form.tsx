import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { DEVICE_TYPES, ORDER_STATUSES } from "@/lib/repair";
import { ClientPicker } from "./client-picker";
import { Field, selectClass } from "./ui";

type Order = Tables<"service_orders">;

const num = (v: string) => (v.trim() === "" ? null : Number(v));

export function OrderForm({ initial, onSaved }: { initial?: Order; onSaved: (o: Order) => void }) {
  const [clientId, setClientId] = useState<string | null>(initial?.client_id ?? null);
  const [f, setF] = useState({
    device_type: initial?.device_type ?? "Celular",
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    serial_number: initial?.serial_number ?? "",
    accessories: initial?.accessories ?? "",
    problem: initial?.problem ?? "",
    diagnosis: initial?.diagnosis ?? "",
    status: initial?.status ?? "recibido",
    estimated_cost: initial?.estimated_cost?.toString() ?? "",
    final_cost: initial?.final_cost?.toString() ?? "",
    deposit: initial?.deposit ? String(initial.deposit) : "",
    warranty_days: String(initial?.warranty_days ?? 30),
    notes: initial?.notes ?? "",
  });
  const [registerDeposit, setRegisterDeposit] = useState(true);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId) {
      toast.error("Elegí o creá un cliente");
      return;
    }
    setSaving(true);
    const payload = {
      client_id: clientId,
      device_type: f.device_type,
      brand: f.brand || null,
      model: f.model || null,
      serial_number: f.serial_number || null,
      accessories: f.accessories || null,
      problem: f.problem,
      diagnosis: f.diagnosis || null,
      status: f.status,
      estimated_cost: num(f.estimated_cost),
      final_cost: num(f.final_cost),
      deposit: num(f.deposit) ?? 0,
      warranty_days: Number(f.warranty_days) || 0,
      notes: f.notes || null,
      ...(f.status === "entregado" && !initial?.delivered_at ? { delivered_at: new Date().toISOString() } : {}),
    };
    const res = initial
      ? await supabase.from("service_orders").update(payload).eq("id", initial.id).select().single()
      : await supabase.from("service_orders").insert(payload).select().single();
    if (res.error) {
      setSaving(false);
      toast.error("No se pudo guardar la orden");
      return;
    }
    if (!initial && registerDeposit && payload.deposit > 0) {
      await supabase.from("transactions").insert({
        type: "ingreso",
        category: "Seña",
        amount: payload.deposit,
        description: `Seña orden #${res.data.number}`,
        service_order_id: res.data.id,
      });
    }
    setSaving(false);
    onSaved(res.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Cliente *" className="sm:col-span-2"><ClientPicker value={clientId} onChange={setClientId} /></Field>
      <Field label="Equipo">
        <select className={selectClass} value={f.device_type} onChange={set("device_type")}>
          {DEVICE_TYPES.map((d) => <option key={d}>{d}</option>)}
        </select>
      </Field>
      <Field label="Marca"><Input value={f.brand} onChange={set("brand")} placeholder="Samsung, Sony…" /></Field>
      <Field label="Modelo"><Input value={f.model} onChange={set("model")} /></Field>
      <Field label="N° de serie / IMEI"><Input value={f.serial_number} onChange={set("serial_number")} /></Field>
      <Field label="Falla reportada *" className="sm:col-span-2"><Textarea required rows={2} value={f.problem} onChange={set("problem")} /></Field>
      <Field label="Accesorios que deja" className="sm:col-span-2"><Input value={f.accessories} onChange={set("accessories")} placeholder="Cargador, funda, chip…" /></Field>
      {initial && (
        <>
          <Field label="Diagnóstico / trabajo realizado" className="sm:col-span-2"><Textarea rows={2} value={f.diagnosis} onChange={set("diagnosis")} /></Field>
          <Field label="Estado">
            <select className={selectClass} value={f.status} onChange={set("status")}>
              {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Costo final ($)"><Input type="number" min="0" step="0.01" value={f.final_cost} onChange={set("final_cost")} /></Field>
        </>
      )}
      <Field label="Costo estimado ($)"><Input type="number" min="0" step="0.01" value={f.estimated_cost} onChange={set("estimated_cost")} /></Field>
      <Field label="Seña ($)"><Input type="number" min="0" step="0.01" value={f.deposit} onChange={set("deposit")} /></Field>
      <Field label="Garantía (días)"><Input type="number" min="0" value={f.warranty_days} onChange={set("warranty_days")} /></Field>
      <Field label="Notas internas" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
      {!initial && (
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <Checkbox checked={registerDeposit} onCheckedChange={(v) => setRegisterDeposit(v === true)} />
          Registrar la seña como ingreso en Financiero
        </label>
      )}
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>
        {saving ? "Guardando…" : initial ? "Guardar cambios" : "Crear orden"}
      </Button>
    </form>
  );
}

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { addDaysISO, formatARS } from "@/lib/format";
import { DEVICE_TYPES, QUOTE_STATUSES, quoteTotal, type QuoteItem } from "@/lib/repair";
import { ClientPicker } from "./client-picker";
import { Field, selectClass } from "./ui";

type Quote = Tables<"quotes">;
type Row = { description: string; qty: string; price: string };

export function quoteItems(q: Pick<Quote, "items">): QuoteItem[] {
  return Array.isArray(q.items) ? (q.items as unknown as QuoteItem[]) : [];
}

export function QuoteForm({ initial, onSaved }: { initial?: Quote; onSaved: (q: Quote) => void }) {
  const [clientId, setClientId] = useState<string | null>(initial?.client_id ?? null);
  const [f, setF] = useState({
    device_type: initial?.device_type ?? "Celular",
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    problem: initial?.problem ?? "",
    status: initial?.status ?? "pendiente",
    valid_until: initial?.valid_until ?? addDaysISO(15),
    notes: initial?.notes ?? "",
  });
  const [rows, setRows] = useState<Row[]>(
    initial
      ? quoteItems(initial).map((i) => ({ description: i.description, qty: String(i.qty), price: String(i.price) }))
      : [
          { description: "Repuesto", qty: "1", price: "" },
          { description: "Mano de obra", qty: "1", price: "" },
        ],
  );
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });
  const setRow = (i: number, k: keyof Row, v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  const items: QuoteItem[] = rows
    .filter((r) => r.description.trim())
    .map((r) => ({ description: r.description.trim(), qty: Number(r.qty) || 0, price: Number(r.price) || 0 }));
  const total = quoteTotal(items);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return void toast.error("Agregá al menos un ítem");
    setSaving(true);
    const payload = {
      client_id: clientId,
      device_type: f.device_type,
      brand: f.brand || null,
      model: f.model || null,
      problem: f.problem || null,
      status: f.status,
      valid_until: f.valid_until || null,
      notes: f.notes || null,
      items,
      total,
    };
    const res = initial
      ? await supabase.from("quotes").update(payload).eq("id", initial.id).select().single()
      : await supabase.from("quotes").insert(payload).select().single();
    setSaving(false);
    if (res.error) return void toast.error("No se pudo guardar el presupuesto");
    onSaved(res.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Cliente" className="sm:col-span-2"><ClientPicker value={clientId} onChange={setClientId} /></Field>
      <Field label="Equipo">
        <select className={selectClass} value={f.device_type} onChange={set("device_type")}>
          {DEVICE_TYPES.map((d) => <option key={d}>{d}</option>)}
        </select>
      </Field>
      <Field label="Marca"><Input value={f.brand} onChange={set("brand")} /></Field>
      <Field label="Modelo"><Input value={f.model} onChange={set("model")} /></Field>
      <Field label="Válido hasta"><Input type="date" value={f.valid_until} onChange={set("valid_until")} /></Field>
      <Field label="Falla / trabajo a realizar" className="sm:col-span-2"><Textarea rows={2} value={f.problem} onChange={set("problem")} /></Field>

      <div className="space-y-2 sm:col-span-2">
        <p className="text-xs text-muted-foreground">Ítems</p>
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_3.5rem_6.5rem_auto] items-center gap-2">
            <Input aria-label="Descripción" placeholder="Descripción" value={r.description} onChange={(e) => setRow(i, "description", e.target.value)} />
            <Input aria-label="Cantidad" type="number" min="0" step="1" value={r.qty} onChange={(e) => setRow(i, "qty", e.target.value)} />
            <Input aria-label="Precio" type="number" min="0" step="0.01" placeholder="$" value={r.price} onChange={(e) => setRow(i, "price", e.target.value)} />
            <Button type="button" variant="ghost" size="icon" aria-label="Quitar ítem" onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 /></Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button type="button" variant="surface" size="sm" onClick={() => setRows([...rows, { description: "", qty: "1", price: "" }])}><Plus /> Agregar ítem</Button>
          <p className="font-display text-lg font-bold">Total {formatARS(total)}</p>
        </div>
      </div>

      {initial && (
        <Field label="Estado">
          <select className={selectClass} value={f.status} onChange={set("status")}>
            {QUOTE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
      )}
      <Field label="Notas / condiciones" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>
        {saving ? "Guardando…" : initial ? "Guardar cambios" : "Crear presupuesto"}
      </Button>
    </form>
  );
}

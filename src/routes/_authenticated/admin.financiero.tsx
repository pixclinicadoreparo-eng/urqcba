import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Download, Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPage, EmptyState, Field, Kpi, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useParts, useTransactions } from "@/lib/admin-queries";
import { lastMonths, monthLabel, partLineCost, summarizeMonth } from "@/lib/finance";
import { formatARS, formatDate, todayISO } from "@/lib/format";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS, methodLabel } from "@/lib/repair";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/financiero")({
  component: Finance,
});

type TxType = "ingreso" | "egreso";

function Finance() {
  const qc = useQueryClient();
  const { data: tx = [], isLoading } = useTransactions();
  const { data: parts = [] } = useParts();
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [filter, setFilter] = useState<"todos" | TxType>("todos");
  const [adding, setAdding] = useState<TxType | null>(null);

  const s = summarizeMonth(tx, month, parts);
  const list = tx.filter((t) => t.date.startsWith(month) && (filter === "todos" || t.type === filter));
  const monthParts = parts.filter((p) => p.used_on.startsWith(month));
  const history = lastMonths(6, todayISO().slice(0, 7)).map((m) => ({ m, ...summarizeMonth(tx, m, parts) }));
  const maxBar = Math.max(1, ...history.map((h) => Math.max(h.income, h.expense + h.partsCost)));

  async function remove(id: string) {
    if (!confirm("¿Eliminar este movimiento?")) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) return void toast.error("No se pudo eliminar");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  function exportCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const exportParts = filter === "ingreso" ? [] : monthParts;
    const lines = [
      ["Fecha", "Tipo", "Categoría", "Descripción", "Medio", "Monto"].join(";"),
      ...list.map((t) => [t.date, t.type, esc(t.category), esc(t.description ?? ""), methodLabel(t.method), String(t.amount).replace(".", ",")].join(";")),
      ...exportParts.map((p) => [
        p.used_on,
        "costo_repuesto",
        "Repuestos de órdenes",
        esc(`${p.description}${p.service_orders?.number ? ` · Orden #${p.service_orders.number}` : ""}`),
        "—",
        String(partLineCost(p)).replace(".", ","),
      ].join(";")),
    ];
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `financiero-${month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <AdminPage
      title="Financiero"
      description="Ingresos, gastos, costo de repuestos y neto del negocio"
      actions={
        <>
          <Button variant="hero" onClick={() => setAdding("ingreso")}><Plus /> Ingreso</Button>
          <Button variant="surface" onClick={() => setAdding("egreso")}><Minus /> Gasto</Button>
        </>
      }
    >
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Mes"><Input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className="w-44" /></Field>
        <Field label="Mostrar">
          <select className={`${selectClass} w-40`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="todos">Todo</option>
            <option value="ingreso">Solo ingresos</option>
            <option value="egreso">Solo gastos</option>
          </select>
        </Field>
        <Button variant="ghost" size="sm" className="ml-auto" onClick={exportCsv} disabled={list.length === 0 && (filter === "ingreso" || monthParts.length === 0)}><Download /> Exportar a Excel</Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label={`Total que entró · ${monthLabel(month)}`} value={formatARS(s.income)} tone="success" />
        <Kpi label="Gastos" value={formatARS(s.expense)} tone="destructive" />
        <Kpi label="Repuestos de órdenes" value={formatARS(s.partsCost)} hint={`${monthParts.length} ítem(s) cargados`} />
        <Kpi label="Total líquido" value={formatARS(s.net)} hint="Ingresos − gastos − repuestos" tone={s.net >= 0 ? "success" : "destructive"} />
      </div>
      <p className="-mt-3 text-xs text-muted-foreground">El neto descuenta automáticamente los repuestos cargados en las órdenes. No los cargues también como gasto para evitar descontarlos dos veces.</p>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="overflow-hidden rounded-xl border bg-card">
          <h2 className="border-b p-4 font-semibold">Movimientos de {monthLabel(month)}</h2>
          {isLoading ? null : list.length === 0 ? (
            <div className="p-4"><EmptyState>No hay movimientos en este mes.</EmptyState></div>
          ) : (
            <ul className="divide-y">
              {list.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm">
                  <span className="w-20 font-mono text-xs text-muted-foreground">{formatDate(t.date)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{t.category}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {t.description || "—"} · {methodLabel(t.method)}
                      {t.service_order_id && (
                        <> · <Link to="/admin/ordenes/$id" params={{ id: t.service_order_id }} className="text-primary hover:underline">ver orden</Link></>
                      )}
                    </span>
                  </span>
                  <span className={cn("font-mono font-semibold", t.type === "ingreso" ? "text-success" : "text-destructive")}>
                    {t.type === "ingreso" ? "+" : "−"}{formatARS(t.amount)}
                  </span>
                  <Button variant="ghost" size="icon" aria-label="Eliminar movimiento" onClick={() => remove(t.id)}><Trash2 /></Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Por categoría</h2>
            {s.byCategory.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {s.byCategory.map((c) => (
                  <li key={`${c.type}${c.category}`} className="flex justify-between gap-2">
                    <span className="truncate">{c.category}</span>
                    <span className={cn("font-mono", c.type === "ingreso" ? "text-success" : "text-destructive")}>{formatARS(c.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Repuestos del mes</h2>
            {monthParts.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Sin repuestos cargados.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {monthParts.slice(0, 8).map((p) => (
                  <li key={p.id} className="flex justify-between gap-2">
                    <span className="min-w-0 truncate">
                      {p.service_orders?.number ? (
                        <Link to="/admin/ordenes/$id" params={{ id: p.service_order_id }} className="hover:text-primary">{p.description} · #{p.service_orders.number}</Link>
                      ) : p.description}
                    </span>
                    <span className="shrink-0 font-mono">{formatARS(partLineCost(p))}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Últimos 6 meses</h2>
            <ul className="mt-3 space-y-3 text-xs">
              {history.map((h) => (
                <li key={h.m}>
                  <button type="button" onClick={() => setMonth(h.m)} className={cn("w-full text-left", h.m === month && "text-primary")}>
                    <span className="flex justify-between"><span className="capitalize">{monthLabel(h.m)}</span><span className="font-mono">{formatARS(h.net)}</span></span>
                    <span className="mt-1 block h-1.5 rounded-full bg-success" style={{ width: `${(h.income / maxBar) * 100}%` }} />
                    <span className="mt-0.5 block h-1.5 rounded-full bg-destructive" style={{ width: `${((h.expense + h.partsCost) / maxBar) * 100}%` }} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <Dialog open={adding !== null} onOpenChange={(v) => !v && setAdding(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{adding === "egreso" ? "Nuevo gasto" : "Nuevo ingreso"}</DialogTitle></DialogHeader>
          {adding && (
            <TxForm
              type={adding}
              onSaved={() => {
                setAdding(null);
                toast.success("Movimiento guardado");
                qc.invalidateQueries({ queryKey: ["admin"] });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

function TxForm({ type, onSaved }: { type: TxType; onSaved: () => void }) {
  const cats = type === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const [f, setF] = useState({ category: cats[0] ?? "", amount: "", method: "efectivo", date: todayISO(), description: "" });
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(f.amount);
    if (!(amount > 0)) return void toast.error("Ingresá un monto mayor a cero");
    setSaving(true);
    const { error } = await supabase.from("transactions").insert({ type, category: f.category, amount, method: f.method, date: f.date, description: f.description || null });
    setSaving(false);
    if (error) return void toast.error("No se pudo guardar");
    onSaved();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Monto ($) *"><Input type="number" required min="0" step="0.01" value={f.amount} onChange={set("amount")} autoFocus /></Field>
      <Field label="Fecha"><Input type="date" required value={f.date} onChange={set("date")} /></Field>
      <Field label="Categoría">
        <select className={selectClass} value={f.category} onChange={set("category")}>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Medio de pago">
        <select className={selectClass} value={f.method} onChange={set("method")}>
          {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </Field>
      <Field label="Descripción" className="sm:col-span-2"><Input value={f.description} onChange={set("description")} placeholder={type === "ingreso" ? "Venta de cargador…" : "Compra de pantalla…"} /></Field>
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
    </form>
  );
}

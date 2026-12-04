import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { AdminPage, EmptyState, Kpi, StatusBadge } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useMessages, useOrders, useParts, useQuotes, useTransactions } from "@/lib/admin-queries";
import { summarizeMonth } from "@/lib/finance";
import { formatARS, formatDate, todayISO } from "@/lib/format";
import { ACTIVE_ORDER_STATUSES, orderStatusLabel, orderStatusTone, type OrderStatus } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data: orders = [] } = useOrders();
  const { data: quotes = [] } = useQuotes();
  const { data: tx = [] } = useTransactions();
  const { data: parts = [] } = useParts();
  const { data: msgs = [] } = useMessages();

  const month = todayISO().slice(0, 7);
  const summary = summarizeMonth(tx, month, parts);
  const { income, expense, partsCost, net } = summary;
  const active = orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status as OrderStatus));
  const ready = orders.filter((o) => o.status === "listo");

  return (
    <AdminPage
      title="Hola 👋"
      description="Resumen del taller"
      actions={
        <>
          <Button asChild variant="hero"><Link to="/admin/ordenes" search={{ nueva: true }}><Plus /> Nueva orden</Link></Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Órdenes activas" value={active.length} hint={`${ready.length} listas para retirar`} tone="primary" />
        <Kpi label="Presupuestos pendientes" value={quotes.filter((q) => q.status === "pendiente").length} />
        <Kpi label="Ingresos del mes" value={formatARS(income)} tone="success" />
        <Kpi label="Neto del mes" value={formatARS(net)} hint={`Gastos ${formatARS(expense)} + repuestos ${formatARS(partsCost)}`} tone={net >= 0 ? "success" : "destructive"} />
      </div>

      {msgs.some((m) => !m.read) && (
        <Link to="/admin/mensajes" className="flex items-center justify-between rounded-xl border border-primary/50 bg-primary/10 p-4 text-sm hover:bg-primary/15">
          <span>Tenés <b>{msgs.filter((m) => !m.read).length}</b> mensaje(s) nuevo(s) desde la web.</span>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
      )}

      <section className="rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="font-semibold">Órdenes en el taller</h2>
          <Button asChild variant="link" size="sm"><Link to="/admin/ordenes">Ver todas</Link></Button>
        </div>
        {active.length === 0 ? (
          <div className="p-4"><EmptyState>No hay equipos en el taller.</EmptyState></div>
        ) : (
          <ul className="divide-y">
            {active.slice(0, 10).map((o) => (
              <li key={o.id}>
                <Link to="/admin/ordenes/$id" params={{ id: o.id }} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 hover:bg-muted/50">
                  <span className="font-mono text-sm text-primary">#{o.number}</span>
                  <span className="min-w-0 flex-1 truncate">
                    <b>{o.clients?.name ?? "Sin cliente"}</b> · {o.device_type} {o.brand} {o.model}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(o.received_at)}</span>
                  <StatusBadge tone={orderStatusTone(o.status)}>{orderStatusLabel(o.status)}</StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}

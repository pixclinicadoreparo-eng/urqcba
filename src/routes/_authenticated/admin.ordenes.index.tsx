import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { OrderForm } from "@/components/admin/order-form";
import { AdminPage, EmptyState, StatusBadge, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useOrders } from "@/lib/admin-queries";
import { formatARS, formatDate } from "@/lib/format";
import { ACTIVE_ORDER_STATUSES, ORDER_STATUSES, orderBalance, orderStatusLabel, orderStatusTone, type OrderStatus } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/ordenes/")({
  validateSearch: (s: Record<string, unknown>): { nueva?: boolean } => (s["nueva"] ? { nueva: true } : {}),
  component: Orders,
});

function Orders() {
  const { nueva } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: orders = [], isLoading } = useOrders();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("activas");
  const [open, setOpen] = useState(!!nueva);

  const term = q.toLowerCase();
  const list = orders.filter((o) => {
    if (status === "activas" && !ACTIVE_ORDER_STATUSES.includes(o.status as OrderStatus)) return false;
    if (status !== "activas" && status !== "todas" && o.status !== status) return false;
    if (!term) return true;
    return [String(o.number), o.clients?.name, o.clients?.phone, o.brand, o.model, o.device_type].some((v) => v?.toLowerCase().includes(term));
  });

  return (
    <AdminPage
      title="Órdenes de servicio"
      description="Equipos ingresados al taller"
      actions={<Button variant="hero" onClick={() => setOpen(true)}><Plus /> Nueva orden</Button>}
    >
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar por N°, cliente, teléfono, modelo…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className={`${selectClass} w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="activas">En taller</option>
          <option value="todas">Todas</option>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay órdenes para mostrar.</EmptyState>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {list.map((o) => (
            <li key={o.id}>
              <Link to="/admin/ordenes/$id" params={{ id: o.id }} className="grid gap-1 p-4 hover:bg-muted/50 sm:grid-cols-[5rem_1fr_auto_auto] sm:items-center sm:gap-4">
                <span className="font-mono text-primary">#{o.number}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{o.clients?.name ?? "Sin cliente"}</span>
                  <span className="block truncate text-xs text-muted-foreground">{o.device_type} {o.brand} {o.model} · {o.problem}</span>
                </span>
                <span className="text-xs text-muted-foreground sm:text-right">
                  {formatDate(o.received_at)}
                  {(o.final_cost ?? o.estimated_cost) != null && <span className="block font-mono text-foreground">{formatARS(o.final_cost ?? o.estimated_cost)}</span>}
                  {(o.final_cost ?? o.estimated_cost) != null && <span className="block font-mono text-primary">Saldo {formatARS(orderBalance(o))}</span>}
                </span>
                <StatusBadge tone={orderStatusTone(o.status)}>{orderStatusLabel(o.status)}</StatusBadge>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v && nueva) navigate({ to: "/admin/ordenes", search: {}, replace: true }); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Nueva orden de servicio</DialogTitle></DialogHeader>
          <OrderForm
            onSaved={(o) => {
              qc.invalidateQueries({ queryKey: ["admin"] });
              toast.success(`Orden #${o.number} creada`);
              navigate({ to: "/admin/ordenes/$id", params: { id: o.id } });
            }}
          />
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { QuoteForm } from "@/components/admin/quote-form";
import { AdminPage, EmptyState, StatusBadge, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useQuotes } from "@/lib/admin-queries";
import { formatARS, formatDate } from "@/lib/format";
import { QUOTE_STATUSES, quoteStatusLabel, quoteStatusTone } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/presupuestos/")({
  validateSearch: (s: Record<string, unknown>): { nueva?: boolean } => (s["nueva"] ? { nueva: true } : {}),
  component: Quotes,
});

function Quotes() {
  const { nueva } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: quotes = [], isLoading } = useQuotes();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("todas");
  const [open, setOpen] = useState(!!nueva);

  const term = q.toLowerCase();
  const list = quotes.filter((x) => {
    if (status !== "todas" && x.status !== status) return false;
    if (!term) return true;
    return [String(x.number), x.clients?.name, x.clients?.phone, x.brand, x.model, x.device_type].some((v) => v?.toLowerCase().includes(term));
  });

  return (
    <AdminPage
      title="Presupuestos"
      description="Armá, imprimí y enviá presupuestos; si el cliente acepta, pasalo a orden."
      actions={<Button variant="hero" onClick={() => setOpen(true)}><Plus /> Nuevo presupuesto</Button>}
    >
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar por N°, cliente, modelo…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className={`${selectClass} w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="todas">Todos</option>
          {QUOTE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay presupuestos para mostrar.</EmptyState>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {list.map((x) => (
            <li key={x.id}>
              <Link to="/admin/presupuestos/$id" params={{ id: x.id }} className="grid gap-1 p-4 hover:bg-muted/50 sm:grid-cols-[5rem_1fr_auto_auto] sm:items-center sm:gap-4">
                <span className="font-mono text-primary">P-{x.number}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{x.clients?.name ?? "Sin cliente"}</span>
                  <span className="block truncate text-xs text-muted-foreground">{x.device_type} {x.brand} {x.model}{x.problem ? ` · ${x.problem}` : ""}</span>
                </span>
                <span className="text-xs text-muted-foreground sm:text-right">
                  {formatDate(x.created_at)}
                  <span className="block font-mono text-foreground">{formatARS(x.total)}</span>
                </span>
                <StatusBadge tone={quoteStatusTone(x.status)}>{quoteStatusLabel(x.status)}</StatusBadge>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v && nueva) navigate({ to: "/admin/presupuestos", search: {}, replace: true }); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Nuevo presupuesto</DialogTitle></DialogHeader>
          <QuoteForm
            onSaved={(x) => {
              qc.invalidateQueries({ queryKey: ["admin"] });
              toast.success(`Presupuesto P-${x.number} creado`);
              navigate({ to: "/admin/presupuestos/$id", params: { id: x.id } });
            }}
          />
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ClientForm } from "@/components/admin/client-form";
import { clientsQueryKey, useClients, type Client } from "@/components/admin/client-picker";
import { AdminPage, EmptyState, StatusBadge } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useOrders } from "@/lib/admin-queries";
import { toArgWhatsapp, whatsappLink } from "@/lib/business";
import { orderStatusLabel, orderStatusTone } from "@/lib/repair";

export const Route = createFileRoute("/_authenticated/admin/clientes")({
  component: Clients,
});

function Clients() {
  const qc = useQueryClient();
  const { data: clients = [], isLoading } = useClients();
  const { data: orders = [] } = useOrders();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Client | "new" | null>(null);

  const term = q.toLowerCase();
  const list = clients.filter((c) => !term || [c.name, c.phone, c.document, c.email].some((v) => v?.toLowerCase().includes(term)));

  async function remove(c: Client) {
    if (!confirm(`¿Eliminar a ${c.name}? Sus órdenes y presupuestos quedan guardados sin cliente.`)) return;
    const { error } = await supabase.from("clients").delete().eq("id", c.id);
    if (error) return void toast.error("No se pudo eliminar");
    qc.invalidateQueries({ queryKey: ["admin"] });
    toast.success("Cliente eliminado");
  }

  return (
    <AdminPage title="Clientes" description={`${clients.length} cliente(s) registrados`} actions={<Button variant="hero" onClick={() => setEditing("new")}><Plus /> Nuevo cliente</Button>}>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar por nombre, teléfono, DNI…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay clientes para mostrar.</EmptyState>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {list.map((c) => {
            const own = orders.filter((o) => o.client_id === c.id);
            const last = own[0];
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {[c.phone, c.document && `DNI ${c.document}`, c.email].filter(Boolean).join(" · ") || "Sin datos de contacto"}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{own.length} orden(es)</span>
                  {last && (
                    <Link to="/admin/ordenes/$id" params={{ id: last.id }} className="hover:opacity-80">
                      <StatusBadge tone={orderStatusTone(last.status)}>#{last.number} {orderStatusLabel(last.status)}</StatusBadge>
                    </Link>
                  )}
                </div>
                <div className="flex gap-1">
                  {c.phone && (
                    <Button asChild variant="ghost" size="icon" aria-label="WhatsApp">
                      <a href={whatsappLink(undefined, toArgWhatsapp(c.phone))} target="_blank" rel="noreferrer"><WhatsAppIcon /></a>
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => setEditing(c)}><Pencil /></Button>
                  <Button variant="ghost" size="icon" aria-label="Eliminar" className="text-destructive" onClick={() => remove(c)}><Trash2 /></Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing === "new" ? "Nuevo cliente" : "Editar cliente"}</DialogTitle></DialogHeader>
          {editing && (
            <ClientForm
              key={editing === "new" ? "new" : editing.id}
              {...(editing === "new" ? {} : { initial: editing })}
              onSaved={() => {
                qc.invalidateQueries({ queryKey: clientsQueryKey });
                qc.invalidateQueries({ queryKey: ["admin"] });
                setEditing(null);
                toast.success("Cliente guardado");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

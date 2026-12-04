import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPage, EmptyState, StatusBadge } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useMessages } from "@/lib/admin-queries";
import { toArgWhatsapp, whatsappLink } from "@/lib/business";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/mensajes")({
  component: Messages,
});

function Messages() {
  const qc = useQueryClient();
  const { data: msgs = [], isLoading } = useMessages();
  const [filter, setFilter] = useState<"todos" | "nuevos">("todos");
  const list = filter === "nuevos" ? msgs.filter((m) => !m.read) : msgs;
  const unread = msgs.filter((m) => !m.read).length;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "messages"] });

  async function setRead(id: string, read: boolean) {
    const { error } = await supabase.from("contact_messages").update({ read }).eq("id", id);
    if (error) return void toast.error("No se pudo actualizar");
    refresh();
  }

  async function remove(id: string) {
    if (!confirm("¿Eliminar este mensaje?")) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return void toast.error("No se pudo eliminar");
    refresh();
    toast.success("Mensaje eliminado");
  }

  return (
    <AdminPage title="Mensajes" description={`${msgs.length} mensaje(s) desde la web · ${unread} sin leer`}>
      <div className="flex gap-2">
        <Button size="sm" variant={filter === "todos" ? "hero" : "surface"} onClick={() => setFilter("todos")}>Todos</Button>
        <Button size="sm" variant={filter === "nuevos" ? "hero" : "surface"} onClick={() => setFilter("nuevos")}>Sin leer ({unread})</Button>
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay mensajes para mostrar.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {list.map((m) => (
            <li key={m.id} className={cn("rounded-xl border bg-card p-4", !m.read && "border-primary/60")}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {m.name} {!m.read && <StatusBadge tone="primary">Nuevo</StatusBadge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[formatDate(m.created_at), m.phone, m.email, m.device && `Equipo: ${m.device}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-1">
                  {m.phone && (
                    <Button asChild variant="ghost" size="icon" aria-label="Responder por WhatsApp">
                      <a
                        href={whatsappLink(`Hola ${m.name}, te escribimos de Urquiza Tech por tu consulta.`, toArgWhatsapp(m.phone))}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => !m.read && setRead(m.id, true)}
                      >
                        <WhatsAppIcon />
                      </a>
                    </Button>
                  )}
                  {m.email && (
                    <Button asChild variant="ghost" size="icon" aria-label="Responder por email">
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent("Tu consulta en Urquiza Tech")}`}><Mail /></a>
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" aria-label={m.read ? "Marcar como no leído" : "Marcar como leído"} onClick={() => setRead(m.id, !m.read)}>
                    <Check className={cn(m.read && "text-success")} />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Eliminar" className="text-destructive" onClick={() => remove(m.id)}><Trash2 /></Button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}

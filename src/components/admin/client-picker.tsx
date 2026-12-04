import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronsUpDown, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";
import { ClientForm } from "./client-form";

export type Client = Tables<"clients">;

export const clientsQueryKey = ["admin", "clients"];

export function useClients() {
  return useQuery({
    queryKey: clientsQueryKey,
    queryFn: async () => {
      const { data, error } = await supabase.from("clients").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function ClientPicker({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const { data: clients = [] } = useClients();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const selected = clients.find((c) => c.id === value);

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" role="combobox" className="min-w-0 flex-1 justify-between font-normal">
            <span className="truncate">{selected ? `${selected.name}${selected.phone ? ` · ${selected.phone}` : ""}` : "Elegí un cliente…"}</span>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar por nombre o teléfono…" />
            <CommandList>
              <CommandEmpty>Sin resultados.</CommandEmpty>
              <CommandGroup>
                {clients.map((c) => (
                  <CommandItem
                    key={c.id}
                    value={`${c.name} ${c.phone ?? ""} ${c.document ?? ""} ${c.id}`}
                    onSelect={() => {
                      onChange(c.id);
                      setOpen(false);
                    }}
                  >
                    <Check className={cn("h-4 w-4", value === c.id ? "opacity-100" : "opacity-0")} />
                    <span className="truncate">{c.name}</span>
                    {c.phone && <span className="ml-auto text-xs text-muted-foreground">{c.phone}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Button type="button" variant="surface" size="icon" onClick={() => setCreating(true)} aria-label="Nuevo cliente">
        <UserPlus />
      </Button>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo cliente</DialogTitle>
          </DialogHeader>
          <ClientForm
            onSaved={(c) => {
              qc.invalidateQueries({ queryKey: clientsQueryKey });
              onChange(c.id);
              setCreating(false);
              toast.success("Cliente creado");
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Field } from "./ui";

export function ClientForm({ initial, onSaved }: { initial?: Tables<"clients">; onSaved: (c: Tables<"clients">) => void }) {
  const [f, setF] = useState({
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    document: initial?.document ?? "",
    address: initial?.address ?? "",
    notes: initial?.notes ?? "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setSaving(true);
    const payload = { ...f, name: f.name.trim() };
    const res = initial
      ? await supabase.from("clients").update(payload).eq("id", initial.id).select().single()
      : await supabase.from("clients").insert(payload).select().single();
    setSaving(false);
    if (res.error) {
      toast.error("No se pudo guardar el cliente");
      return;
    }
    onSaved(res.data);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Nombre y apellido *" className="sm:col-span-2"><Input required value={f.name} onChange={set("name")} /></Field>
      <Field label="Teléfono / WhatsApp"><Input value={f.phone} onChange={set("phone")} placeholder="351 …" /></Field>
      <Field label="DNI / CUIT"><Input value={f.document} onChange={set("document")} /></Field>
      <Field label="Email"><Input type="email" value={f.email} onChange={set("email")} /></Field>
      <Field label="Dirección"><Input value={f.address} onChange={set("address")} /></Field>
      <Field label="Notas" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>{saving ? "Guardando…" : "Guardar cliente"}</Button>
    </form>
  );
}

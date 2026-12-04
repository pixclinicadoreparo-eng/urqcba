import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Gamepad2, ListPlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageInput } from "@/components/admin/image-input";
import { AdminPage, EmptyState, Field } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAdminGames } from "@/lib/admin-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/juegos")({
  component: Games,
});

type Game = Tables<"xbox_games">;
const GENRES = ["Acción", "Aventura", "Deportes", "Carreras", "Shooter", "Pelea", "RPG", "Estrategia", "Infantil", "Música"];

function Games() {
  const qc = useQueryClient();
  const { data: games = [], isLoading } = useAdminGames();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Game | "new" | null>(null);
  const [bulk, setBulk] = useState(false);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["public"] });
  };
  const term = q.toLowerCase();
  const list = games.filter((g) => !term || g.title.toLowerCase().includes(term) || g.genre.toLowerCase().includes(term));

  async function remove(g: Game) {
    if (!confirm(`¿Eliminar "${g.title}" del catálogo?`)) return;
    const { error } = await supabase.from("xbox_games").delete().eq("id", g.id);
    if (error) return void toast.error("No se pudo eliminar");
    refresh();
  }

  async function toggle(g: Game, active: boolean) {
    const { error } = await supabase.from("xbox_games").update({ active }).eq("id", g.id);
    if (error) return void toast.error("No se pudo actualizar");
    refresh();
  }

  return (
    <AdminPage
      title="Juegos Xbox 360"
      description={`${games.filter((g) => g.active).length} visibles en el catálogo de ${games.length}`}
      actions={
        <>
          <Button variant="surface" onClick={() => setBulk(true)}><ListPlus /> Cargar varios</Button>
          <Button variant="hero" onClick={() => setEditing("new")}><Plus /> Nuevo juego</Button>
        </>
      }
    >
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar juego o género…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay juegos cargados.</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((g) => (
            <article key={g.id} className={cn("flex flex-col overflow-hidden rounded-xl border bg-card", !g.active && "opacity-60")}>
              <div className="relative aspect-[3/4] bg-surface bg-circuit">
                {g.image_url ? (
                  <img src={g.image_url} alt={`Carátula de ${g.title}`} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center text-xs text-muted-foreground">
                    <Gamepad2 className="h-8 w-8 text-primary/70" /> Sin carátula
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <p className="line-clamp-2 text-sm font-medium leading-snug">{g.title}</p>
                <p className="font-mono text-xs text-muted-foreground">{g.genre}{g.size_gb ? ` · ${g.size_gb} GB` : ""}</p>
                <div className="mt-auto flex items-center justify-between">
                  <Switch checked={g.active} onCheckedChange={(v) => toggle(g, v)} aria-label="Visible en el catálogo" />
                  <div className="flex">
                    <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => setEditing(g)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" aria-label="Eliminar" className="text-destructive" onClick={() => remove(g)}><Trash2 /></Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editing === "new" ? "Nuevo juego" : "Editar juego"}</DialogTitle></DialogHeader>
          {editing && (
            <GameForm
              key={editing === "new" ? "new" : editing.id}
              {...(editing === "new" ? {} : { initial: editing })}
              onSaved={() => {
                refresh();
                setEditing(null);
                toast.success("Juego guardado");
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={bulk} onOpenChange={setBulk}>
        <DialogContent>
          <DialogHeader><DialogTitle>Cargar varios juegos</DialogTitle></DialogHeader>
          <BulkForm onSaved={(n) => { refresh(); setBulk(false); toast.success(`${n} juego(s) agregados`); }} />
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

function GameForm({ initial, onSaved }: { initial?: Game; onSaved: () => void }) {
  const [f, setF] = useState({
    title: initial?.title ?? "",
    genre: initial?.genre ?? "Acción",
    size_gb: initial?.size_gb != null ? String(initial.size_gb) : "",
    image_url: initial?.image_url ?? "",
    active: initial?.active ?? true,
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: f.title.trim(),
      genre: f.genre.trim() || "Acción",
      size_gb: f.size_gb.trim() === "" ? null : Number(f.size_gb),
      image_url: f.image_url.trim() || null,
      active: f.active,
    };
    const { error } = initial
      ? await supabase.from("xbox_games").update(payload).eq("id", initial.id)
      : await supabase.from("xbox_games").insert(payload);
    setSaving(false);
    if (error) return void toast.error("No se pudo guardar el juego");
    onSaved();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Carátula" className="sm:col-span-2">
        <ImageInput folder="games" aspect="aspect-[3/4]" value={f.image_url} onChange={(image_url) => setF((p) => ({ ...p, image_url }))} />
      </Field>
      <Field label="Título *" className="sm:col-span-2"><Input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Género">
        <Input list="game-genres" value={f.genre} onChange={(e) => setF({ ...f, genre: e.target.value })} />
        <datalist id="game-genres">{GENRES.map((g) => <option key={g} value={g} />)}</datalist>
      </Field>
      <Field label="Tamaño (GB)"><Input type="number" min="0" step="0.1" value={f.size_gb} onChange={(e) => setF({ ...f, size_gb: e.target.value })} /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /> Visible en el catálogo</label>
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>{saving ? "Guardando…" : "Guardar juego"}</Button>
    </form>
  );
}

function BulkForm({ onSaved }: { onSaved: (n: number) => void }) {
  const [text, setText] = useState("");
  const [genre, setGenre] = useState("Acción");
  const [saving, setSaving] = useState(false);
  const titles = Array.from(new Set(text.split("\n").map((t) => t.trim()).filter(Boolean)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (titles.length === 0) return;
    setSaving(true);
    const { error } = await supabase.from("xbox_games").insert(titles.map((title) => ({ title, genre })));
    setSaving(false);
    if (error) return void toast.error("No se pudieron agregar");
    onSaved(titles.length);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Un título por línea"><Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Halo 3\nGears of War 2\nFIFA 19"} /></Field>
      <Field label="Género para todos">
        <Input list="game-genres-bulk" value={genre} onChange={(e) => setGenre(e.target.value)} />
        <datalist id="game-genres-bulk">{GENRES.map((g) => <option key={g} value={g} />)}</datalist>
      </Field>
      <p className="text-xs text-muted-foreground">Después podés editar cada uno para subir la carátula.</p>
      <Button type="submit" variant="hero" className="w-full" disabled={saving || titles.length === 0}>
        {saving ? "Guardando…" : `Agregar ${titles.length} juego(s)`}
      </Button>
    </form>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Package, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageInput } from "@/components/admin/image-input";
import { AdminPage, EmptyState, Field, StatusBadge } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAdminProducts } from "@/lib/admin-queries";
import { formatARS } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/productos")({
  component: Products,
});

type Product = Tables<"products">;
const DEFAULT_CATEGORIES = ["Accesorios", "Cargadores", "Cables", "Fundas", "Auriculares", "Joysticks", "Repuestos", "Gaming"];

function Products() {
  const qc = useQueryClient();
  const { data: products = [], isLoading } = useAdminProducts();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["public"] });
  };
  const categories = Array.from(new Set([...DEFAULT_CATEGORIES, ...products.map((p) => p.category)]));
  const term = q.toLowerCase();
  const list = products.filter((p) => !term || [p.name, p.category, p.description].some((v) => v?.toLowerCase().includes(term)));

  async function patch(p: Product, values: Partial<Product>) {
    const { error } = await supabase.from("products").update(values).eq("id", p.id);
    if (error) return void toast.error("No se pudo actualizar");
    refresh();
  }

  async function remove(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}" de la tienda?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) return void toast.error("No se pudo eliminar");
    refresh();
    toast.success("Producto eliminado");
  }

  return (
    <AdminPage
      title="Productos de la tienda"
      description={`${products.filter((p) => p.active).length} visibles en la web de ${products.length}`}
      actions={<Button variant="hero" onClick={() => setEditing("new")}><Plus /> Nuevo producto</Button>}
    >
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar producto o categoría…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {isLoading ? null : list.length === 0 ? (
        <EmptyState>No hay productos. Tocá "Nuevo producto" para cargar el primero.</EmptyState>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {list.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-surface">
                {p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : <Package className="m-auto mt-4 h-8 w-8 text-muted-foreground" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  {p.featured && <Star className="h-4 w-4 fill-primary text-primary" aria-label="Destacado" />}
                  <span className="truncate">{p.name}</span>
                </p>
                <p className="text-xs text-muted-foreground">{p.category} · <span className="font-mono text-foreground">{formatARS(p.price)}</span></p>
              </div>
              <StatusBadge tone={p.stock > 0 ? "success" : "destructive"}>{p.stock > 0 ? `Stock ${p.stock}` : "Sin stock"}</StatusBadge>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <Switch checked={p.active} onCheckedChange={(v) => patch(p, { active: v })} aria-label="Visible en la web" /> Visible
              </label>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => setEditing(p)}><Pencil /></Button>
                <Button variant="ghost" size="icon" aria-label="Eliminar" className="text-destructive" onClick={() => remove(p)}><Trash2 /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editing === "new" ? "Nuevo producto" : "Editar producto"}</DialogTitle></DialogHeader>
          {editing && (
            <ProductForm
              key={editing === "new" ? "new" : editing.id}
              {...(editing === "new" ? {} : { initial: editing })}
              categories={categories}
              onSaved={() => {
                refresh();
                setEditing(null);
                toast.success("Producto guardado");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

function ProductForm({ initial, categories, onSaved }: { initial?: Product; categories: string[]; onSaved: () => void }) {
  const [f, setF] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "Accesorios",
    price: initial ? String(initial.price) : "",
    stock: initial ? String(initial.stock) : "1",
    image_url: initial?.image_url ?? "",
    active: initial?.active ?? true,
    featured: initial?.featured ?? false,
  });
  const [saving, setSaving] = useState(false);
  const set = (k: "name" | "description" | "category" | "price" | "stock") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: f.name.trim(),
      description: f.description.trim() || null,
      category: f.category.trim() || "Accesorios",
      price: Number(f.price) || 0,
      stock: Math.max(0, Math.floor(Number(f.stock) || 0)),
      image_url: f.image_url.trim() || null,
      active: f.active,
      featured: f.featured,
    };
    const { error } = initial
      ? await supabase.from("products").update(payload).eq("id", initial.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) return void toast.error("No se pudo guardar el producto");
    onSaved();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label="Foto" className="sm:col-span-2">
        <ImageInput folder="products" value={f.image_url} onChange={(image_url) => setF((p) => ({ ...p, image_url }))} />
      </Field>
      <Field label="Nombre *" className="sm:col-span-2"><Input required value={f.name} onChange={set("name")} /></Field>
      <Field label="Descripción" className="sm:col-span-2"><Textarea rows={2} value={f.description} onChange={set("description")} /></Field>
      <Field label="Categoría">
        <Input list="product-categories" value={f.category} onChange={set("category")} />
        <datalist id="product-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </Field>
      <Field label="Precio ($) *"><Input type="number" required min="0" step="0.01" value={f.price} onChange={set("price")} /></Field>
      <Field label="Stock"><Input type="number" min="0" step="1" value={f.stock} onChange={set("stock")} /></Field>
      <div className="flex flex-col justify-end gap-2 text-sm">
        <label className="flex items-center gap-2"><Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /> Visible en la web</label>
        <label className="flex items-center gap-2"><Switch checked={f.featured} onCheckedChange={(v) => setF({ ...f, featured: v })} /> Destacado en el inicio</label>
      </div>
      <Button type="submit" variant="hero" className="sm:col-span-2" disabled={saving}>{saving ? "Guardando…" : "Guardar producto"}</Button>
    </form>
  );
}

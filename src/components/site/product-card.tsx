import { Package, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatARS } from "@/lib/format";

export type PublicProduct = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  stock: number;
  image_url: string | null;
};

export function ProductCard({ product }: { product: PublicProduct }) {
  const { add } = useCart();
  const out = product.stock <= 0;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-colors hover:border-primary/50">
      <div className="relative aspect-square overflow-hidden bg-surface bg-circuit">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-12 w-12 text-primary/70" />
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground backdrop-blur">
          {product.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        {product.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{product.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-display text-xl font-bold">{formatARS(product.price)}</p>
            <p className={out ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>{out ? "Sin stock" : "Disponible"}</p>
          </div>
          <Button
            size="icon"
            variant="hero"
            disabled={out}
            aria-label={`Agregar ${product.name} al carrito`}
            onClick={() => {
              add({ id: product.id, name: product.name, price: Number(product.price) });
              toast.success("Agregado al carrito", { description: product.name });
            }}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </article>
  );
}

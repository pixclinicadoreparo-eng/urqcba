import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { buildOrderMessage } from "@/lib/cart";
import { formatARS } from "@/lib/format";
import { WhatsAppIcon } from "./whatsapp-icon";
import { useWhatsapp } from "@/hooks/use-site-settings";

export function CartSheet() {
  const wa = useWhatsapp();
  const { items, count, total, setQty, remove, clear } = useCart();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="surface" size="icon" className="relative" aria-label={`Carrito (${count})`}>
          <ShoppingBag />
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[0.65rem] font-bold text-primary-foreground">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-display">Tu pedido</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground">
            <ShoppingBag className="h-10 w-10 text-primary" />
            <p>Tu carrito está vacío.</p>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{i.name}</p>
                    <p className="font-mono text-sm text-muted-foreground">{formatARS(i.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Restar">
                      <Minus />
                    </Button>
                    <span className="w-6 text-center font-mono text-sm">{i.qty}</span>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Sumar">
                      <Plus />
                    </Button>
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground" onClick={() => remove(i.id)} aria-label="Quitar">
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t bg-surface p-5">
              <Input placeholder="Tu nombre (opcional)" value={name} onChange={(e) => setName(e.target.value)} />
              <Textarea placeholder="Comentario: retiro, envío, modelo de celular…" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-display text-2xl font-bold">{formatARS(total)}</span>
              </div>
              <Button asChild variant="whatsapp" size="xl" className="w-full">
                <a href={wa(buildOrderMessage(items, { name, note }))} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> Enviar pedido por WhatsApp
                </a>
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Te confirmamos stock y forma de pago por WhatsApp.
              </p>
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={clear}>
                Vaciar carrito
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

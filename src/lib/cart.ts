import { formatARS } from "./format";

export type CartItem = { id: string; name: string; price: number; qty: number };

export function cartCount(items: CartItem[]) {
  return items.reduce((s, i) => s + i.qty, 0);
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((s, i) => s + i.price * i.qty, 0);
}

export function buildOrderMessage(items: CartItem[], customer?: { name?: string; note?: string }) {
  const lines = [
    "¡Hola Urquiza Tech! Quiero hacer este pedido de la tienda:",
    "",
    ...items.map((i) => `• ${i.qty} x ${i.name} — ${formatARS(i.price * i.qty)}`),
    "",
    `Total: ${formatARS(cartTotal(items))}`,
  ];
  if (customer?.name?.trim()) lines.push(`Nombre: ${customer.name.trim()}`);
  if (customer?.note?.trim()) lines.push(`Comentario: ${customer.note.trim()}`);
  return lines.join("\n");
}

export function buildGamesMessage(titles: string[], totalGb: number, note?: string) {
  const lines = [
    "¡Hola Urquiza Tech! Quiero cargar estos juegos en mi Xbox 360:",
    "",
    ...titles.map((t) => `• ${t}`),
    "",
    `Total: ${titles.length} juego${titles.length === 1 ? "" : "s"} (~${totalGb.toFixed(1)} GB)`,
  ];
  if (note?.trim()) lines.push(`Comentario: ${note.trim()}`);
  return lines.join("\n");
}

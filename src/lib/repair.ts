export const DEVICE_TYPES = [
  "Celular",
  "Computadora / Notebook",
  "TV",
  "Consola Xbox",
  "Consola PlayStation",
  "Lavarropas",
  "Electrónica general",
  "Otro",
] as const;

export const ORDER_STATUSES = [
  { value: "recibido", label: "Recibido", tone: "info" },
  { value: "diagnostico", label: "En diagnóstico", tone: "warning" },
  { value: "esperando_repuesto", label: "Esperando repuesto", tone: "warning" },
  { value: "en_reparacion", label: "En reparación", tone: "primary" },
  { value: "listo", label: "Listo para retirar", tone: "success" },
  { value: "entregado", label: "Entregado", tone: "muted" },
  { value: "cancelado", label: "Cancelado", tone: "destructive" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];
export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "recibido",
  "diagnostico",
  "esperando_repuesto",
  "en_reparacion",
  "listo",
];

export const QUOTE_STATUSES = [
  { value: "pendiente", label: "Pendiente", tone: "warning" },
  { value: "aprobado", label: "Aprobado", tone: "success" },
  { value: "rechazado", label: "Rechazado", tone: "destructive" },
  { value: "vencido", label: "Vencido", tone: "muted" },
] as const;

export type Tone = "info" | "warning" | "primary" | "success" | "muted" | "destructive";

export function orderStatusLabel(v: string) {
  return ORDER_STATUSES.find((s) => s.value === v)?.label ?? v;
}
export function orderStatusTone(v: string): Tone {
  return ORDER_STATUSES.find((s) => s.value === v)?.tone ?? "muted";
}
export function quoteStatusLabel(v: string) {
  return QUOTE_STATUSES.find((s) => s.value === v)?.label ?? v;
}
export function quoteStatusTone(v: string): Tone {
  return QUOTE_STATUSES.find((s) => s.value === v)?.tone ?? "muted";
}

export type QuoteItem = { description: string; qty: number; price: number };

export function quoteTotal(items: QuoteItem[]) {
  return items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
}

/** Balance still owed on an order: final (or estimated) cost minus the deposit, never negative. */
export function orderBalance(o: { final_cost: number | null; estimated_cost: number | null; deposit: number | null }) {
  const cost = o.final_cost ?? o.estimated_cost ?? 0;
  return Math.max(0, Number(cost) - Number(o.deposit ?? 0));
}

/** Balance the customer is shown: only once the final price is confirmed, so an estimate never becomes a debt. */
export function clientBalance(o: { final_cost: number | null; deposit: number | null }) {
  if (o.final_cost == null) return null;
  return orderBalance({ final_cost: o.final_cost, estimated_cost: null, deposit: o.deposit });
}

export const PAYMENT_METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "tarjeta", label: "Tarjeta" },
  { value: "mercadopago", label: "Mercado Pago" },
  { value: "otro", label: "Otro" },
] as const;

export const INCOME_CATEGORIES = ["Reparación", "Seña", "Venta tienda", "Carga de juegos", "Otro ingreso"];
export const EXPENSE_CATEGORIES = [
  "Repuestos",
  "Alquiler",
  "Servicios (luz, internet)",
  "Herramientas",
  "Sueldos",
  "Impuestos",
  "Mercadería tienda",
  "Otro gasto",
];

export function methodLabel(v: string) {
  return PAYMENT_METHODS.find((m) => m.value === v)?.label ?? v;
}

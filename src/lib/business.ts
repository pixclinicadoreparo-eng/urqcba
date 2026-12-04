export const BUSINESS = {
  name: "Urquiza Tech",
  tagline: "Servicio técnico de electrónica",
  street: "Humberto Primo 4916",
  neighborhood: "Villa Urquiza",
  city: "Córdoba, Córdoba",
  phoneDisplay: "351 541-5397",
  phoneRaw: "3515415397",
  whatsapp: "5493515415397",
} as const;

export type BusinessLocation = {
  address_street: string;
  address_neighborhood: string;
  address_city: string;
  map_lat: number | null;
  map_lng: number | null;
  map_zoom: number;
};

/** "Calle 123, Barrio, Ciudad" skipping empty parts. */
export function formatAddress(l: Pick<BusinessLocation, "address_street" | "address_neighborhood" | "address_city">) {
  return [l.address_street, l.address_neighborhood, l.address_city].map((x) => x.trim()).filter(Boolean).join(", ");
}

function hasPin(l: BusinessLocation): l is BusinessLocation & { map_lat: number; map_lng: number } {
  return l.map_lat !== null && l.map_lng !== null;
}

/** What Google Maps should look for: the exact pin when set, otherwise the address. */
function mapQuery(l: BusinessLocation) {
  return hasPin(l) ? `${l.map_lat},${l.map_lng}` : `${formatAddress(l)}, Argentina`;
}

/** Link that opens Google Maps with directions to the shop. */
export function mapsDirectionsUrl(l: BusinessLocation) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(l))}`;
}

/** Keyless Google Maps embed for an iframe. */
export function mapsEmbedUrl(l: BusinessLocation) {
  const zoom = Math.min(21, Math.max(3, Math.round(l.map_zoom || 16)));
  return `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(l))}&z=${zoom}&output=embed`;
}

/**
 * Read a map point from what the owner pastes: "-31.38, -64.22" or a Google Maps link
 * (…/@-31.38,-64.22,17z, …?q=-31.38,-64.22, …!3d-31.38!4d-64.22). Returns null if none is valid.
 */
export function parseMapPoint(text: string): { lat: number; lng: number } | null {
  let t = text.trim();
  try {
    t = decodeURIComponent(t);
  } catch {
    // keep the raw text when it is not valid URL encoding
  }
  const num = "(-?\\d{1,3}(?:\\.\\d+)?)";
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`),
    new RegExp(`@${num},${num}`),
    new RegExp(`[?&](?:q|query|destination|ll|center)=${num},\\s*${num}`),
    new RegExp(`^${num}\\s*[,;\\s]\\s*${num}$`),
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (!m) continue;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
  }
  return null;
}

/** Build a wa.me link; defaults to the shop's WhatsApp. */
export function whatsappLink(message?: string, phone: string = BUSINESS.whatsapp) {
  const base = `https://wa.me/${phone}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Normalize an Argentine phone (as a customer would type it) to the wa.me format 549XXXXXXXXXX.
 * Handles leading 0, the mobile "15" prefix after a 3-digit area code, and +54 prefixes.
 */
export function toArgWhatsapp(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("549")) return d;
  if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  // 351 15 5415397 -> 351 5415397
  if (d.length === 12 && d.slice(3, 5) === "15") d = d.slice(0, 3) + d.slice(5);
  return `549${d}`;
}

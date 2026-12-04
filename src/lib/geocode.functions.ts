import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

type GeocodeResult = { ok: true; lat: number; lng: number; address: string } | { ok: false; error: string };

/** Admin-only: find the map point for an address typed in the settings. */
export const geocodeAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ address: z.string().trim().min(3).max(200) }).parse(d))
  .handler(async ({ data, context }): Promise<GeocodeResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (isAdmin !== true) return { ok: false, error: "Solo el administrador puede usar esta función." };

    const lovableKey = process.env["LOVABLE_API_KEY"];
    const mapsKey = process.env["GOOGLE_MAPS_API_KEY"];
    if (!lovableKey || !mapsKey) return { ok: false, error: "Google Maps todavía no está conectado." };

    const url = `${GATEWAY_URL}/maps/api/geocode/json?address=${encodeURIComponent(data.address)}&region=ar&language=es&components=country:AR`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": mapsKey } });
    if (res.status === 403) {
      console.error("geocode 403", await res.text());
      return { ok: false, error: "Google Maps rechazó la búsqueda. Revisá la conexión de Google Maps." };
    }
    if (!res.ok) {
      console.error(`geocode failed [${res.status}]`, await res.text());
      return { ok: false, error: "No se pudo buscar la dirección. Probá de nuevo." };
    }
    const body = (await res.json()) as {
      status?: string;
      results?: { formatted_address?: string; geometry?: { location?: { lat?: number; lng?: number } } }[];
    };
    const first = body.results?.[0];
    const loc = first?.geometry?.location;
    if (body.status !== "OK" || typeof loc?.lat !== "number" || typeof loc.lng !== "number") {
      return { ok: false, error: "No encontramos esa dirección. Revisala o marcá el punto a mano en el mapa." };
    }
    return { ok: true, lat: loc.lat, lng: loc.lng, address: first?.formatted_address ?? data.address };
  });

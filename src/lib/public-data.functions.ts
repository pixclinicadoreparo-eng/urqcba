import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_SETTINGS } from "./site-settings";

function publicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("products")
    .select("id, name, description, category, price, stock, image_url, featured")
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("name");
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listGames = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("xbox_games")
    .select("id, title, genre, size_gb, image_url")
    .eq("active", true)
    .order("title");
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("site_settings")
    .select("whatsapp, phone_display, hours, announcement, hero_title, hero_highlight, hero_subtitle, about, address_street, address_neighborhood, address_city, map_lat, map_lng, map_zoom, warranty_terms")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("site_settings", error.message);
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) };
});

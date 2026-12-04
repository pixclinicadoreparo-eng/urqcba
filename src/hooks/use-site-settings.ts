import { useSuspenseQuery } from "@tanstack/react-query";
import { formatAddress, mapsDirectionsUrl, mapsEmbedUrl, toArgWhatsapp, whatsappLink } from "@/lib/business";
import { settingsQuery } from "@/lib/public-queries";

/** Site-wide editable settings; the root loader preloads them. */
export function useSiteSettings() {
  return useSuspenseQuery(settingsQuery).data;
}

/** wa.me link builder pointing at the shop's current WhatsApp number. */
export function useWhatsapp() {
  const s = useSiteSettings();
  const phone = toArgWhatsapp(s.whatsapp);
  return (message?: string) => whatsappLink(message, phone);
}

/** Shop address and map links, as set in the admin settings. */
export function useShopLocation() {
  const s = useSiteSettings();
  return { address: formatAddress(s), directionsUrl: mapsDirectionsUrl(s), embedUrl: mapsEmbedUrl(s) };
}

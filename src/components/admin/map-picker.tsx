/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { MapPinOff } from "lucide-react";

declare global {
  interface Window {
    __urqMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

/** Start view when no pin is set yet: Córdoba city, not the shop itself. */
const CORDOBA = { lat: -31.4201, lng: -64.1888 };

let loader: Promise<void> | null = null;
let authFailed = false;

function loadGoogleMaps(key: string, channel: string): Promise<void> {
  if (typeof google !== "undefined" && google.maps?.Map) return Promise.resolve();
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      window.__urqMapsReady = () => resolve();
      window.gm_authFailure = () => {
        authFailed = true;
        reject(new Error("auth"));
      };
      const s = document.createElement("script");
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=__urqMapsReady&channel=${encodeURIComponent(channel)}&language=es&region=AR`;
      s.async = true;
      s.onerror = () => {
        loader = null;
        reject(new Error("load"));
      };
      document.head.appendChild(s);
    });
  }
  return loader;
}

export function mapPickerAvailable() {
  return Boolean(import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"]);
}

type Props = {
  lat: number | null;
  lng: number | null;
  zoom: number;
  onPick: (lat: number, lng: number) => void;
  onZoom: (zoom: number) => void;
};

/** Interactive map: click to drop the pin, drag it to fine-tune. */
export function MapPicker({ lat, lng, zoom, onPick, onZoom }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const cb = useRef({ onPick, onZoom });
  cb.current = { onPick, onZoom };
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const key = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"] as string | undefined;
  const channel = (import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"] as string | undefined) ?? "";

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    loadGoogleMaps(key, channel)
      .then(() => {
        if (cancelled || !el.current || authFailed) return;
        const start = lat !== null && lng !== null ? { lat, lng } : null;
        const map = new google.maps.Map(el.current, {
          center: start ?? CORDOBA,
          zoom: start ? zoom : 12,
          clickableIcons: false,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        });
        map.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) cb.current.onPick(e.latLng.lat(), e.latLng.lng());
        });
        map.addListener("zoom_changed", () => {
          const z = map.getZoom();
          if (z && markerRef.current) cb.current.onZoom(z);
        });
        mapRef.current = map;
        setState("ready");
      })
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
    // The map is created once; later pin changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || state !== "ready") return;
    if (lat === null || lng === null) {
      markerRef.current?.setMap(null);
      markerRef.current = null;
      return;
    }
    const pos = { lat, lng };
    if (!markerRef.current) {
      const m = new google.maps.Marker({ map, position: pos, draggable: true, title: "Tu local" });
      m.addListener("dragend", () => {
        const p = m.getPosition();
        if (p) cb.current.onPick(p.lat(), p.lng());
      });
      markerRef.current = m;
    } else {
      markerRef.current.setPosition(pos);
    }
    if (!map.getBounds()?.contains(pos)) {
      map.panTo(pos);
      if ((map.getZoom() ?? 0) < 15) map.setZoom(17);
    }
  }, [lat, lng, state]);

  if (!key || state === "error") {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        <MapPinOff className="h-6 w-6" />
        <p>El mapa para marcar el punto no está disponible ahora.</p>
        <p>Recargá la página en un momento para volver a intentarlo.</p>
      </div>
    );
  }

  return (
    <div className="relative h-80 overflow-hidden rounded-lg border">
      <div ref={el} className="h-full w-full" />
      {state === "loading" && <div className="absolute inset-0 flex items-center justify-center bg-muted text-sm text-muted-foreground">Cargando mapa…</div>}
    </div>
  );
}

import { describe, expect, it } from "vitest";
import { formatAddress, mapsDirectionsUrl, mapsEmbedUrl, parseMapPoint, type BusinessLocation } from "@/lib/business";

const base: BusinessLocation = {
  address_street: "Humberto Primo 4916",
  address_neighborhood: "Villa Urquiza",
  address_city: "Córdoba, Córdoba",
  map_lat: null,
  map_lng: null,
  map_zoom: 16,
};

describe("shop location from the admin settings", () => {
  it("shows the address the owner typed, skipping empty parts", () => {
    expect(formatAddress(base)).toBe("Humberto Primo 4916, Villa Urquiza, Córdoba, Córdoba");
    expect(formatAddress({ ...base, address_neighborhood: " " })).toBe("Humberto Primo 4916, Córdoba, Córdoba");
  });

  it("without a pin, the map searches the address", () => {
    expect(mapsEmbedUrl(base)).toContain(encodeURIComponent("Humberto Primo 4916, Villa Urquiza, Córdoba, Córdoba, Argentina"));
  });

  it("with a pin, the map and directions use the exact point", () => {
    const pinned = { ...base, map_lat: -31.38, map_lng: -64.22, map_zoom: 18 };
    expect(mapsEmbedUrl(pinned)).toContain(`q=${encodeURIComponent("-31.38,-64.22")}&z=18`);
    expect(mapsDirectionsUrl(pinned)).toContain(`destination=${encodeURIComponent("-31.38,-64.22")}`);
  });

  it("reads a pasted point from coordinates or Google Maps links", () => {
    expect(parseMapPoint("-31.3812, -64.2201")).toEqual({ lat: -31.3812, lng: -64.2201 });
    expect(parseMapPoint("https://www.google.com/maps/@-31.38,-64.22,17z")).toEqual({ lat: -31.38, lng: -64.22 });
    expect(parseMapPoint("https://www.google.com/maps/place/X/data=!3d-31.381!4d-64.221")).toEqual({ lat: -31.381, lng: -64.221 });
    expect(parseMapPoint("https://maps.google.com/?q=-31.38,-64.22")).toEqual({ lat: -31.38, lng: -64.22 });
    expect(parseMapPoint("Humberto Primo 4916")).toBeNull();
    expect(parseMapPoint("200, 10")).toBeNull();
  });
});

import type { Property } from "@/types/property";

export interface LatLng {
  lat: number;
  lng: number;
}

export const AGENCY_GEO: LatLng = { lat: 48.8397, lng: 2.3503 };

const PROPERTY_GEO: Record<string, LatLng> = {
  "prop-501": { lat: 48.8426, lng: 2.3497 },
  "prop-502": { lat: 48.8422, lng: 2.3561 },
  "prop-503": { lat: 48.8388, lng: 2.3458 },
  "prop-504": { lat: 48.8424, lng: 2.3521 },
  "prop-505": { lat: 48.8405, lng: 2.3543 },
  "prop-506": { lat: 48.8403, lng: 2.3470 },
  "prop-507": { lat: 48.8372, lng: 2.3519 },
  "prop-508": { lat: 48.8391, lng: 2.3486 },
  "prop-509": { lat: 48.8411, lng: 2.3527 },
};

export const QUARTER_GEO: Record<string, LatLng> = {
  "Rue Mouffetard": { lat: 48.8422, lng: 2.3496 },
  "Censier-Daubenton": { lat: 48.8404, lng: 2.3522 },
  "Place Monge": { lat: 48.8428, lng: 2.3518 },
  "Jardin des Plantes": { lat: 48.8441, lng: 2.3560 },
  "Rue Claude Bernard": { lat: 48.8399, lng: 2.3462 },
  "Port-Royal": { lat: 48.8389, lng: 2.3430 },
  Gobelins: { lat: 48.8365, lng: 2.3516 },
  Panthéon: { lat: 48.8462, lng: 2.3464 },
};

function hashToUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function getPropertyGeo(property: Pick<Property, "id" | "quarter">): LatLng {
  const known = PROPERTY_GEO[property.id];
  if (known) return known;
  const base = QUARTER_GEO[property.quarter] ?? AGENCY_GEO;
  // Spread properties added from the agency cockpit so they don't stack on the quarter centroid.
  return {
    lat: base.lat + (hashToUnit(`${property.id}-lat`) - 0.5) * 0.0012,
    lng: base.lng + (hashToUnit(`${property.id}-lng`) - 0.5) * 0.0018,
  };
}

const TILE = 256;

function worldPoint({ lat, lng }: LatLng, zoom: number) {
  const scale = TILE * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

/** Pixel offset of `point` from `center` on a Web Mercator map at `zoom`. */
export function projectOffset(point: LatLng, center: LatLng, zoom: number) {
  const p = worldPoint(point, zoom);
  const c = worldPoint(center, zoom);
  return { x: p.x - c.x, y: p.y - c.y };
}

function unproject(x: number, y: number, zoom: number): LatLng {
  const scale = TILE * 2 ** zoom;
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return { lat, lng };
}

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Highest integer zoom (and matching map centre) at which every point fits
 * inside the viewport once `pad` is reserved for overlaid UI.
 */
export function fitView(
  points: LatLng[],
  width: number,
  height: number,
  pad: Padding,
  range = { min: 13, max: 17 }
): { zoom: number; center: LatLng } {
  const pts = points.length > 0 ? points : [AGENCY_GEO];
  const availW = Math.max(40, width - pad.left - pad.right);
  const availH = Math.max(40, height - pad.top - pad.bottom);
  let zoom = range.min;
  for (let z = range.max; z >= range.min; z--) {
    const world = pts.map((p) => worldPoint(p, z));
    const spanX = Math.max(...world.map((w) => w.x)) - Math.min(...world.map((w) => w.x));
    const spanY = Math.max(...world.map((w) => w.y)) - Math.min(...world.map((w) => w.y));
    if (spanX <= availW && spanY <= availH) {
      zoom = z;
      break;
    }
  }
  const world = pts.map((p) => worldPoint(p, zoom));
  const midX = (Math.max(...world.map((w) => w.x)) + Math.min(...world.map((w) => w.x))) / 2;
  const midY = (Math.max(...world.map((w) => w.y)) + Math.min(...world.map((w) => w.y))) / 2;
  const shiftX = pad.left + availW / 2 - width / 2;
  const shiftY = pad.top + availH / 2 - height / 2;
  return { zoom, center: unproject(midX - shiftX, midY - shiftY, zoom) };
}

/** Keyless Google Maps embed centred on `center`, without a pin. */
export function googleEmbedUrl(center: LatLng, zoom: number): string {
  return `https://maps.google.com/maps?ll=${center.lat.toFixed(6)},${center.lng.toFixed(6)}&z=${zoom}&hl=fr&output=embed`;
}

/** Keyless Google Maps embed with a Google pin on `query`. */
export function googlePlaceEmbedUrl(query: string, zoom = 16): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&hl=fr&output=embed`;
}

export function googleMapsLink(point: LatLng): string {
  return `https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}`;
}

export function googleDirectionsLink(point: LatLng): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}&travelmode=walking`;
}

export function walkingMinutes(from: LatLng, to: LatLng): number {
  const R = 6371000;
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const meters = 2 * R * Math.asin(Math.sqrt(a));
  return Math.max(1, Math.round((meters * 1.3) / 80));
}

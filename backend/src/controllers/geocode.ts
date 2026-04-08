/**
 * geocode.ts - geocoding utilities
 * @param query
 * @returns
 */

// osmGeocode - geocode a location using OpenStreetMap Nominatim
export async function osmGeocode(
  query: string,
): Promise<{ lat: number; lng: number } | null> {
  const url =
    "https://nominatim.openstreetmap.org/search" +
    `?q=${encodeURIComponent(query)}&format=json&limit=1`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "DuckPlanner/1.0 (CSCE490 Capstone)",
    },
  });

  if (!res.ok) return null;

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) return null;

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
  };
}

type GeocodeTask = {
  query: string;
  resolve: (r: { lat: number; lng: number } | null) => void;
};

const geocodeQueue: GeocodeTask[] = [];
let drainRunning = false;

// drainGeocodeQueue - drain the geocode queue
async function drainGeocodeQueue(): Promise<void> {
  if (drainRunning) return;
  drainRunning = true;
  while (geocodeQueue.length > 0) {
    const task = geocodeQueue.shift()!;
    try {
      task.resolve(await osmGeocode(task.query));
    } catch {
      task.resolve(null);
    }
    if (geocodeQueue.length > 0) {
      await new Promise<void>((r) => setTimeout(r, 1100));
    }
  }
  drainRunning = false;
}

// osmGeocodeThrottled - throttled geocoder
export function osmGeocodeThrottled(
  query: string,
): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    geocodeQueue.push({ query, resolve });
    drainGeocodeQueue();
  });
}

import type { Farm } from "./data/farms";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export async function fetchFarms(category: string): Promise<Farm[]> {
  const q =
    category === "All" ? "" : `?category=${encodeURIComponent(category)}`;
  const res = await fetch(`${API}/farms${q}`);
  if (!res.ok) throw new Error(`Failed to load farms (${res.status})`);
  const rows = await res.json();
  return rows.map((r: any) => ({
    id: Number(r.id), // pg returns BIGINT as a string
    name: r.name,
    town: r.suburb,
    tags: r.tags,
    lat: r.lat,
    lng: r.lng,
  }));
}

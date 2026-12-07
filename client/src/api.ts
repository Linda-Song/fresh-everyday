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

export type Product = {
  id: number;
  name: string;
  description: string | null;
  priceCents: number;
  quantity: number;
  category: string;
};

export type FarmDetail = {
  id: number;
  name: string;
  town: string;
  state: string;
  postcode: string;
  description: string | null;
  lat: number;
  lng: number;
  products: Product[];
};

export async function fetchFarm(id: string): Promise<FarmDetail> {
  const res = await fetch(`${API}/farms/${id}`);
  if (res.status === 404) throw new Error("Farm not found");
  if (!res.ok) throw new Error(`Failed to load farm (${res.status})`);
  const r = await res.json();
  return {
    id: Number(r.id),
    name: r.name,
    town: r.suburb,
    state: r.state,
    postcode: r.postcode,
    description: r.description,
    lat: r.lat,
    lng: r.lng,
    products: r.products.map((p: any) => ({
      id: Number(p.id),
      name: p.name,
      description: p.description,
      priceCents: p.price_cents,
      quantity: p.quantity,
      category: p.category,
    })),
  };
}

export type User = { id: number; email: string; name: string; role: string };

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}
export function loginRequest(
  email: string,
  password: string,
): Promise<{ token: string; user: User }> {
  return postJson("/auth/login", { email, password });
}

export function registerRequest(name: string, email: string, password: string) {
  return postJson("/auth/register", { name, email, password });
}

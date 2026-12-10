import type { Farm } from "./data/farms";

// API layer: every call from the React app to the Express server lives here.
// Pages and components use these functions instead of calling fetch directly.
// The functions also convert the server's data (snake_case, numbers as
// strings) into the shapes the app uses (camelCase, real numbers).

// Server address. In Docker it is "/api" (set at build time and proxied by
// nginx); for local development it falls back to localhost:3000.
const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// ---------- Farms (public) ----------

// Get the farm list, optionally filtered by product category.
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

// Get one farm with all of its products.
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

// ---------- Login and sign-up ----------

export type User = { id: number; email: string; name: string; role: string };

// Helper: send a JSON POST request. If the server returns an error,
// throw it with the server's message.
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

// Log in and receive the JWT token and the user info.
export function loginRequest(
  email: string,
  password: string,
): Promise<{ token: string; user: User }> {
  return postJson("/auth/login", { email, password });
}

export function registerRequest(name: string, email: string, password: string) {
  return postJson("/auth/register", { name, email, password });
}

// An error that also carries the HTTP status code, so callers can react
// to it (for example, 401 means the login has expired).
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ---------- Orders (customer) ----------

// Place an order for one farm. The token proves who is ordering.
export async function placeOrder(
  token: string,
  storeId: number,
  items: { productId: number; quantity: number }[],
) {
  const res = await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ storeId, items }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(res.status, data.error ?? "Could not place order");
  return data;
}

export type OrderItem = {
  productId: number;
  name: string;
  quantity: number;
  unitPriceCents: number;
};

export type Order = {
  id: number;
  storeId: number;
  storeName: string;
  status: string;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
};

// The shape of an order exactly as the server sends it.
type RawOrder = {
  id: string | number;
  store_id: string | number;
  store_name: string;
  status: string;
  total_cents: string | number;
  created_at: string;
  items: {
    productId: string | number;
    name: string;
    quantity: number;
    unitPriceCents: string | number;
  }[];
};

// Get the logged-in customer's orders.
export async function fetchMyOrders(token: string): Promise<Order[]> {
  const res = await fetch(`${API}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(res.status, data.error ?? "Could not load orders");

  return (data as RawOrder[]).map((o) => ({
    id: Number(o.id),
    storeId: Number(o.store_id),
    storeName: o.store_name,
    status: o.status,
    totalCents: Number(o.total_cents),
    createdAt: o.created_at,
    items: o.items.map((i) => ({
      productId: Number(i.productId),
      name: i.name,
      quantity: i.quantity,
      unitPriceCents: Number(i.unitPriceCents),
    })),
  }));
}

// ---------- Admin ----------

// Common helper for requests that send the token (used by the admin features).
async function authRequest(
  method: string,
  path: string,
  token: string,
  body?: unknown,
) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Request failed");
  return data;
}

// One row of the admin table: a product at a farm, with its stock.
export type AdminRow = {
  productId: number;
  sku: string;
  name: string;
  category: string;
  priceCents: number;
  isActive: boolean;
  storeId: number;
  storeName: string;
  quantity: number;
};

export type Category = { id: number; name: string };

// The shape of an admin row exactly as the server sends it.
type RawAdminRow = {
  product_id: string | number;
  sku: string;
  name: string;
  category: string;
  price_cents: string | number;
  is_active: boolean;
  store_id: string | number;
  store_name: string;
  quantity: string | number;
};

// Get every product at every farm, with prices and stock.
export async function adminFetchInventory(token: string): Promise<AdminRow[]> {
  const data = (await authRequest(
    "GET",
    "/admin/inventory",
    token,
  )) as RawAdminRow[];
  return data.map((r) => ({
    productId: Number(r.product_id),
    sku: r.sku,
    name: r.name,
    category: r.category,
    priceCents: Number(r.price_cents),
    isActive: r.is_active,
    storeId: Number(r.store_id),
    storeName: r.store_name,
    quantity: Number(r.quantity),
  }));
}

export async function adminFetchCategories(token: string): Promise<Category[]> {
  const data = (await authRequest("GET", "/admin/categories", token)) as {
    id: string | number;
    name: string;
  }[];
  return data.map((c) => ({ id: Number(c.id), name: c.name }));
}

// Create a new product (the server also sets its starting stock at every farm).
export function adminCreateProduct(
  token: string,
  input: {
    sku: string;
    name: string;
    categoryId: number;
    priceCents: number;
    initialStock: number;
  },
) {
  return authRequest("POST", "/admin/products", token, input);
}

// Change a product's price or show/hide it.
export function adminUpdateProduct(
  token: string,
  id: number,
  patch: { priceCents?: number; isActive?: boolean },
) {
  return authRequest("PATCH", `/admin/products/${id}`, token, patch);
}

// Set the stock of one product at one farm.
export function adminSetStock(
  token: string,
  input: { storeId: number; productId: number; quantity: number },
) {
  return authRequest("PUT", "/admin/inventory", token, input);
}

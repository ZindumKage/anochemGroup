// Server-side fetchers for server components. Failures return empty data so pages still render.
const API = process.env.API_URL || "http://localhost:2000/api";
const EMPTY = { items: [], page: 1, totalPages: 1, totalItems: 0 };

async function get(path, revalidate = 300) {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// path: "" (all), "/search/term" or "/category/slug"
export async function listProducts({ path = "", page = 1, limit = 12, brand } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (brand) q.set("brand", brand); // needs backend support (brand field)
  return (await get(`/products${path}?${q}`)) ?? EMPTY;
}
export const getProducts = async (o = {}) => (await listProducts({ ...o, limit: o.limit ?? 8 })).items;
export const getProduct = (slug) => get(`/products/${encodeURIComponent(slug)}`);
export const getRelated = async (slug) => (await get(`/products/${encodeURIComponent(slug)}/related`)) ?? [];

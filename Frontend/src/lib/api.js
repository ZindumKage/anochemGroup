// Server-side fetchers for server components. Failures return empty data so pages still render.
const API = process.env.API_URL || "http://localhost:2000/api";
const EMPTY = { items: [], page: 1, totalPages: 1, totalItems: 0 };

// tags let the backend refresh these on demand (see app/api/revalidate/route.js)
async function get(path, revalidate = 300, tags = []) {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate, tags } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// path: "" (all), "/search/term" or "/category/slug"
export async function listProducts({ path = "", page = 1, limit = 12, brand, category } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (brand) q.set("brand", brand);          // needs backend filter (brandSlug)
  if (category) q.set("category", category); // needs backend filter (categorySlug)
  return (await get(`/products${path}?${q}`, 300, ["products"])) ?? EMPTY;
}
export const getProducts = async (o = {}) => (await listProducts({ ...o, limit: o.limit ?? 8 })).items;
export const getProduct = (slug) => get(`/products/${encodeURIComponent(slug)}`, 300, ["products"]);
export const getRelated = async (slug) => (await get(`/products/${encodeURIComponent(slug)}/related`, 300, ["products"])) ?? [];

// Recently launched products. Needs GET /api/products/new-launches on the backend (returns an array).
// Until that exists the call fails quietly and the home page hides the section.
export const getNewLaunches = async () => {
  const data = await get("/products/new-launches", 300, ["products"]);
  return Array.isArray(data) ? data : data?.items ?? [];
};

// About page content. Needs GET /api/about on the backend; every field is optional, so the page still works without it.
export async function getAbout() {
  const data = await get("/about", 300, ["site"]);
  return {
    title: data?.title || "About us",
    intro: data?.intro || "",
    sections: Array.isArray(data?.sections) ? data.sections : [],
    seoTitle: data?.seoTitle,
    seoDescription: data?.seoDescription,
  };
}

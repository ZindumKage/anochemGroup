import { cache } from "react";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";
import { COMPANY } from "@/lib/company";
import { HOME } from "@/lib/home";

const API = process.env.API_URL || "http://localhost:2000/api";

// Inactive items are hidden; the rest are sorted by `order`. An empty or missing list falls back to the built-in one.
const clean = (list, fallback) => {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  return list.filter((x) => x.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

// One request per page render (React cache), revalidated every 60s or on demand with revalidateTag("site").
// If the API is down, the built-in values keep the site working.
export const getSite = cache(async () => {
  let data = null;
  try {
    const res = await fetch(`${API}/site`, { next: { revalidate: 60, tags: ["site"] } });
    if (res.ok) data = await res.json();
  } catch {
    // API unreachable: use fallbacks below
  }
  return {
    company: { ...COMPANY, ...data?.company, socials: { ...COMPANY.socials, ...data?.company?.socials } },
    home: {
      ...HOME, ...data?.home,
      heritage: { ...HOME.heritage, ...data?.home?.heritage },
      trust: Array.isArray(data?.home?.trust) ? data.home.trust : HOME.trust,
    },
    brands: clean(data?.brands, BRANDS),
    categories: clean(data?.categories, CATEGORIES),
  };
});

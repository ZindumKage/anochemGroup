import { env } from "../config/env";

// Tells the website to drop its cached copy after an admin change.
// Call it AFTER clearing Redis (otherwise the website would re-fetch the stale Redis copy).
// It never throws: if the website is unreachable, the change still shows up when its cache expires.
export async function revalidateWebsite(tags: Array<"site" | "products">) {
  if (!env.NEXT_REVALIDATE_URL || !env.REVALIDATE_SECRET) return;
  try {
    const res = await fetch(env.NEXT_REVALIDATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-revalidate-secret": env.REVALIDATE_SECRET },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) console.error(`Website revalidate failed: ${res.status}`);
  } catch (err) {
    console.error("Website revalidate request failed:", (err as Error).message);
  }
}

import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by the backend after an admin saves. Needs REVALIDATE_SECRET (same value as in the backend).
const ALLOWED = new Set(["site", "products"]);

function sameSecret(sent, expected) {
  const a = Buffer.from(sent ?? "");
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !sameSecret(request.headers.get("x-revalidate-secret"), secret)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const tags = (Array.isArray(body.tags) ? body.tags : []).filter((t) => ALLOWED.has(t));
  // { expire: 0 }: the next visit gets fresh data (this is a call from outside, not a Server Action)
  tags.forEach((t) => revalidateTag(t, { expire: 0 }));
  return Response.json({ revalidated: tags });
}

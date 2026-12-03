import fs from "node:fs";
import path from "node:path";

const EXTS = ["svg", "png", "webp", "jpg", "jpeg"];

// Returns "/brands/<slug>.<ext>" if a logo file exists, otherwise null.
export function getBrandLogo(slug) {
  for (const ext of EXTS) {
    const file = path.join(process.cwd(), "public", "brands", `${slug}.${ext}`);
    if (fs.existsSync(file)) return `/brands/${slug}.${ext}`;
  }
  return null;
}
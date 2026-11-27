import Link from "next/link";
import { BRANDS } from "@/lib/brands";

// Click a brand to swap the hero. The selection lives in the URL (?brand=slug).
export default function BrandStrip({ active }) {
  const item = (isActive) =>
    `shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
      isActive ? "bg-gold text-black" : "bg-white/10 text-white hover:bg-white/20"
    }`;
  return (
    <nav aria-label="Brands" className="flex gap-2 overflow-x-auto pb-1">
      <Link href="/" scroll={false} className={item(!active)} aria-current={!active ? "page" : undefined}>All brands</Link>
      {BRANDS.map((b) => (
        <Link key={b.slug} href={`/?brand=${b.slug}`} scroll={false} className={item(active === b.slug)} aria-current={active === b.slug ? "page" : undefined}>
          {b.name}
        </Link>
      ))}
    </nav>
  );
}

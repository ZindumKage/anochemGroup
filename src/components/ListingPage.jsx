import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";

export default function ListingPage({ title, subtitle, data, basePath, extra, activeCategory }) {
  const chip = (on) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${on ? "bg-gold text-black" : "bg-white/10 text-white hover:bg-white/20"}`;
  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 text-white/60">{subtitle}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/products" className={chip(!activeCategory && basePath === "/products")}>All</Link>
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/products/category/${c.slug}`} className={chip(activeCategory === c.slug)}>{c.name}</Link>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12">
        {data.items.length ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <p className="py-16 text-center text-black/60">
            No products found. Try another search or <Link href="/contact" className="font-semibold underline decoration-gold">contact us</Link>.
          </p>
        )}
        <Pagination basePath={basePath} page={data.page} totalPages={data.totalPages} extra={extra} />
      </section>
    </>
  );
}

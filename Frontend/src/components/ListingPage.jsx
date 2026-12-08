import Link from "next/link";
import { PackageSearch } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import ProductFilters from "@/components/ProductFilters";
import { getSite } from "@/lib/site";

export default async function ListingPage({ title, subtitle, data, basePath, extra, brand, category }) {
  const { brands, categories } = await getSite();
  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 text-white/60">{subtitle}</p>}
          <ProductFilters brand={brand} category={category} brands={brands} categories={categories} />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12">
        {data.items.length ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl bg-gold-soft px-8 py-14 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-black text-gold"><PackageSearch size={28} /></span>
            <h2 className="mt-5 text-2xl font-bold">Nothing here yet</h2>
            <p className="mt-2 text-black/70">We could not find products for this view. Try another filter, or get in touch.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/products" className="rounded-full bg-black px-6 py-2.5 font-semibold text-white hover:bg-gold hover:text-black">View all products</Link>
              <Link href="/contact" className="rounded-full border border-black/20 px-6 py-2.5 font-semibold hover:border-black">Contact us</Link>
            </div>
          </div>
        )}
        <Pagination basePath={basePath} page={data.page} totalPages={data.totalPages} extra={extra} />
      </section>
    </>
  );
}

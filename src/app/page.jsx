import Link from "next/link";
import { getBrand } from "@/lib/brands";
import { getProducts } from "@/lib/api";
import BrandStrip from "@/components/BrandStrip";
import ProductCard from "@/components/ProductCard";

export default async function Home({ searchParams }) {
  const { brand: slug } = await searchParams; // a Promise in current Next
  const brand = getBrand(slug);
  const products = await getProducts({ brand: brand?.slug, limit: 4 });

  const title = brand ? brand.name : "Beauty you can trust, made in Nigeria.";
  const text = brand
    ? brand.tagline
    : "Skincare, haircare and personal care from the brands Nigerians have relied on since 1987.";

  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-8">
          <BrandStrip active={brand?.slug} />

          {/* key remounts this block on brand change, replaying the entrance animation */}
          <div key={brand?.slug ?? "all"} className="stage-in mt-10 grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h1 className={`text-5xl font-extrabold leading-[1.05] sm:text-6xl ${brand ? "text-gold" : ""}`}>{title}</h1>
              <p className="mt-5 max-w-md text-lg text-white/70">{text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={brand ? `/products?brand=${brand.slug}` : "/products"} className="rounded-full bg-gold px-7 py-3 font-semibold text-black transition hover:bg-white">
                  {brand ? `View all ${brand.name}` : "Browse products"}
                </Link>
                <Link href="/contact" className="rounded-full border border-white/30 px-7 py-3 font-semibold transition hover:border-gold hover:text-gold">
                  Request a quote
                </Link>
              </div>
            </div>

            {products.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            ) : (
              <p className="rounded-xl border border-white/15 p-8 text-white/60">
                No products to show yet. Check back soon, or contact us for the full catalogue.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-10 md:grid-cols-[auto_1fr] md:items-start">
          <p className="font-display text-7xl font-extrabold text-gold-deep sm:text-8xl">1987</p>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Nigeria's cosmetics company, from lab to shelf.</h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              Anochemical formulates, tests and manufactures its own products, with quality control at every step, so what reaches you is what we would use ourselves.
            </p>
            <Link href="/about" className="mt-6 inline-block border-b-2 border-gold pb-1 font-semibold hover:text-gold-deep">Read our story</Link>
          </div>
        </div>
      </section>
    </>
  );
}

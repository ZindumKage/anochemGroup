import Link from "next/link";
import { getSite } from "@/lib/site";
import { getProducts } from "@/lib/api";
import BrandStrip from "@/components/BrandStrip";
import ProductGrid from "@/components/ProductGrid";
import HeroPanel from "@/components/HeroPanel";
import NewLaunches from "@/components/NewLaunches";
import {
  TrustStrip,
  CategoryTiles,
  BrandCards,
  Heritage,
} from "@/components/HomeSections";

export default async function Home({ searchParams }) {
  const { brand: slug } = await searchParams;
  const { brands, categories, home } = await getSite();
  const brand = brands.find((b) => b.slug === slug);
  const products = await getProducts({ brand: brand?.slug, limit: 4 });

  const title = brand ? brand.name : home.heroTitle;
  const text = brand ? brand.tagline : home.heroText;

  return (
    <>
      <section className="bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-6 sm:pb-12 sm:pt-8">
          <BrandStrip active={brand?.slug} brands={brands} />
          {/* centered on phones, text on the left from lg up; key replays the entrance animation on brand change */}
          <div
            key={brand?.slug ?? "all"}
            className="stage-in mt-8 grid items-center gap-8 text-center lg:grid-cols-[1fr_1.2fr] lg:gap-10 lg:text-left"
          >
            <div>
              <h1
                className={`text-4xl font-extrabold leading-[1.05] sm:text-6xl ${brand ? "text-gold" : ""}`}
              >
                {title}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-lg text-white/70 lg:mx-0">
                {text}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link
                  href={brand ? `/products?brand=${brand.slug}` : "/products"}
                  className="rounded-full bg-gold px-7 py-3 font-semibold text-black transition hover:bg-white"
                >
                  {brand ? `View all ${brand.name}` : "Browse products"}
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full border border-white/30 px-7 py-3 font-semibold transition hover:border-gold hover:text-gold"
                >
                  Contact us
                </Link>
              </div>
            </div>
            {products.length > 0 ? (
              <ProductGrid products={products} size="hero" />
            ) : (
              <HeroPanel brand={brand} image={brand ? "" : home.heroImage} />
            )}
          </div>
        </div>
      </section>
      <TrustStrip items={home.trust} />
      <BrandCards brands={brands} />
      <NewLaunches />
      <CategoryTiles categories={categories} />
      <Heritage
        brands={brands}
        categories={categories}
        heritage={home.heritage}
      />
    </>
  );
}

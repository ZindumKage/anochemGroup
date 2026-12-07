import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getRelated } from "@/lib/api";
import ProductGallery from "@/components/ProductGallery";
import ProductGrid from "@/components/ProductGrid";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  return p
    ? { title: p.productName, description: p.description?.slice(0, 155) }
    : { title: "Product not found" };
}

export default async function ProductDetail({ params }) {
  const { slug } = await params;
  const [product, related] = await Promise.all([
    getProduct(slug),
    getRelated(slug),
  ]);
  if (!product) notFound();

  return (
    <>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-2">
        <ProductGallery
          images={product.images}
          name={product.productName}
          start={product.coverImageIndex ?? 0}
        />
        <div>
          <Link
            href={`/products?category=${product.categorySlug}`}
            className="rounded-full bg-gold-soft px-4 py-1.5 text-sm font-medium hover:bg-gold"
          >
            {product.category}
          </Link>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {product.productName}
          </h1>
          {product.description && (
            <p className="mt-4 max-w-prose whitespace-pre-line leading-relaxed text-black/70">
              {product.description}
            </p>
          )}
          <div className="mt-8 rounded-2xl bg-black p-6 text-white">
            <h2 className="font-display text-xl font-bold text-gold">
              Interested in this product?
            </h2>
            <p className="mt-2 text-white/70">
              Send us a message, call or email, and we will get back to you.
            </p>
            <Link
              href={`/contact?product=${encodeURIComponent(product.productName)}`}
              className="mt-5 inline-block rounded-full bg-gold px-7 py-3 font-semibold text-black transition hover:bg-white"
            >
              Contact us about this product
            </Link>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="bg-paper">
          <div className="mx-auto max-w-7xl px-5 py-14">
            <h2 className="text-2xl font-bold">You may also like</h2>
            <div className="mt-6">
              <ProductGrid products={related.slice(0, 4)} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

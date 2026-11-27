import ListingPage from "@/components/ListingPage";
import { listProducts } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const { page = "1" } = await searchParams;
  const data = await listProducts({ path: `/category/${slug}`, page: Number(page) || 1 });
  const name = CATEGORIES.find((c) => c.slug === slug)?.name ?? slug.replace(/-/g, " ");
  return (
    <ListingPage title={name} subtitle={`${data.totalItems} products`} data={data} basePath={`/products/category/${slug}`} activeCategory={slug} />
  );
}

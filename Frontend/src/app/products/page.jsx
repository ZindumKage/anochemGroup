import ListingPage from "@/components/ListingPage";
import { listProducts } from "@/lib/api";
import { getSite } from "@/lib/site";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }) {
  const { page = "1", brand: b, category: c } = await searchParams;
  const { brands, categories } = await getSite();
  const brand = brands.find((x) => x.slug === b);
  const category = categories.find((x) => x.slug === c);

  const data = await listProducts({ page: Number(page) || 1, brand: brand?.slug, category: category?.slug });

  const q = new URLSearchParams();
  if (brand) q.set("brand", brand.slug);
  if (category) q.set("category", category.slug);

  return (
    <ListingPage
      title={[brand?.name, category?.name].filter(Boolean).join(" · ") || "All products"}
      subtitle={`${data.totalItems} products`}
      data={data}
      basePath="/products"
      extra={q.toString()}
      brand={brand?.slug}
      category={category?.slug}
    />
  );
}

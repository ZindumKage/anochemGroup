import ListingPage from "@/components/ListingPage";
import { listProducts } from "@/lib/api";
import { getBrand } from "@/lib/brands";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }) {
  const { page = "1", brand: slug } = await searchParams;
  const brand = getBrand(slug);
  const data = await listProducts({ page: Number(page) || 1, brand: brand?.slug });
  return (
    <ListingPage
      title={brand ? brand.name : "All products"}
      subtitle={brand?.tagline ?? `${data.totalItems} products`}
      data={data}
      basePath="/products"
      extra={brand ? `brand=${brand.slug}` : ""}
    />
  );
}

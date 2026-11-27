import ListingPage from "@/components/ListingPage";
import { listProducts } from "@/lib/api";

export default async function SearchPage({ params, searchParams }) {
  const { term } = await params;
  const { page = "1" } = await searchParams;
  const text = decodeURIComponent(term);
  const data = await listProducts({ path: `/search/${encodeURIComponent(text)}`, page: Number(page) || 1 });
  return (
    <ListingPage title={`Results for "${text}"`} subtitle={`${data.totalItems} found`} data={data} basePath={`/products/search/${term}`} />
  );
}

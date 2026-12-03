import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getSite } from "@/lib/site";

const API = process.env.API_URL || "http://localhost:2000/api";

export default async function EditProduct({ params }) {
  const { slug } = await params;
  const { brands, categories } = await getSite();

  // Not cached, so the form always shows the latest saved values.
  let product = null;
  try {
    const res = await fetch(`${API}/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.ok) product = await res.json();
  } catch {
    // backend unreachable
  }
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">Edit product</h1>
      <ProductForm brands={brands} categories={categories} product={product} />
    </div>
  );
}

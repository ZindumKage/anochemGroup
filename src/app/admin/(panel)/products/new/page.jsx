import ProductForm from "@/components/admin/ProductForm";
import { getSite } from "@/lib/site";

export default async function NewProduct() {
  const { brands, categories } = await getSite();
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">Add product</h1>
      <ProductForm brands={brands} categories={categories} />
    </div>
  );
}

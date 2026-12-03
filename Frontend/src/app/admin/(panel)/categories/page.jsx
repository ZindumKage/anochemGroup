import CatalogManager from "@/components/admin/CatalogManager";

export default function CategoriesAdmin() {
  return <CatalogManager config={{ kind: "categories", title: "Categories", singular: "Category", imageField: "image", hasTagline: false }} />;
}

import CatalogManager from "@/components/admin/CatalogManager";

export default function BrandsAdmin() {
  return <CatalogManager config={{ kind: "brands", title: "Brands", singular: "Brand", imageField: "logo", hasTagline: true }} />;
}

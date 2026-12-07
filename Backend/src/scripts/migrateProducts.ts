// One-time: gives existing products a brand, and fixes their category to the new fixed list.
//   npx tsx src/scripts/migrateProducts.ts --dry     shows what it would do, changes nothing
//   npx tsx src/scripts/migrateProducts.ts           applies it
// Run seedCatalog first. Products it cannot match are listed, and you set them in the admin.
import "../config/env";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db";
import { Brand, Category } from "../modules/catalog/catalog.model";
import Product from "../modules/products/product.model";

// EDIT AFTER THE FIRST --dry RUN: old free-text category (lowercase) -> new category slug.
// Example: "skin care": "body-cream"
const CATEGORY_MAP: Record<string, string> = {};

const DRY = process.argv.includes("--dry");

(async () => {
  await connectToDatabase();
  const [brands, categories, products] = await Promise.all([
    Brand.find().lean(),
    Category.find().lean(),
    Product.find({ $or: [{ brandSlug: { $exists: false } }, { brandSlug: "" }] }),
  ]);
  console.log(`${products.length} products without a brand. ${DRY ? "(dry run)" : ""}\n`);

  const counts = new Map<string, number>();
  products.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
  console.log("Current categories in use:");
  console.table([...counts].map(([category, products]) => ({ category, products })));

  const noBrand: string[] = [];
  const noCategory = new Set<string>();
  let updated = 0;

  for (const p of products) {
    const name = p.productName.toLowerCase();
    const brand =
      brands.find((b) => name.startsWith(b.name.toLowerCase())) ?? brands.find((b) => name.includes(b.name.toLowerCase()));
    const catSlug = CATEGORY_MAP[p.category.toLowerCase()] ?? p.categorySlug;
    const category = categories.find((c) => c.slug === catSlug);

    const set: Record<string, string> = {};
    if (brand) Object.assign(set, { brand: brand.name, brandSlug: brand.slug });
    else noBrand.push(p.productName);
    if (category) Object.assign(set, { category: category.name, categorySlug: category.slug });
    else noCategory.add(p.category);

    if (Object.keys(set).length) {
      updated++;
      if (!DRY) await Product.updateOne({ _id: p._id }, { $set: set });
    }
  }

  console.log(`\n${DRY ? "Would update" : "Updated"} ${updated} products.`);
  if (noBrand.length) console.log(`\nNo brand matched (set these in the admin):\n - ${noBrand.join("\n - ")}`);
  if (noCategory.size) console.log(`\nNo category matched, add them to CATEGORY_MAP:\n - ${[...noCategory].join("\n - ")}`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });

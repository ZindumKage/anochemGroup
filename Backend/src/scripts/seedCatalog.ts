// Puts the built-in brands and categories into the database so the admin pages start filled.
// Safe to run more than once: existing items are left exactly as staff edited them.
//   npx tsx src/scripts/seedCatalog.ts
import "../config/env";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db";
import { Brand, Category } from "../modules/catalog/catalog.model";

const brands = [
  { slug: "karen-paris", name: "Karen Paris", tagline: "Lightening body lotions, shower gels and herbal hair care." },
  { slug: "adaure", name: "Adaure", tagline: "African-natural body oils and skincare for soft, radiant skin." },
  { slug: "medi-care", name: "Medi Care", tagline: "Shampoos, conditioners, creams and relaxers for everyday care." },
  { slug: "gold-olive", name: "Gold Olive", tagline: "Olive-based hair and skin essentials." },
  { slug: "sky", name: "Sky Hair Grow", tagline: "Formulas made to help hair grow long and strong." },
  { slug: "almond", name: "Almond", tagline: "Almond-enriched care for skin and hair." },
  { slug: "lutus", name: "Lutus", tagline: "Simple, dependable personal care." },
  { slug: "white-up", name: "White-Up", tagline: "Brightening care for an even, glowing tone." },
];
const categories = [
  { slug: "hair-cream", name: "Hair cream" },
  { slug: "body-cream", name: "Body cream" },
  { slug: "face-cream", name: "Face cream" },
  { slug: "lotions", name: "Lotions" },
  { slug: "bath", name: "Bath" },
  { slug: "soaps", name: "Soaps" },
];

(async () => {
  await connectToDatabase();
  for (const [i, b] of brands.entries()) {
    await Brand.updateOne({ slug: b.slug }, { $setOnInsert: { ...b, order: i + 1, active: true } }, { upsert: true });
  }
  for (const [i, c] of categories.entries()) {
    await Category.updateOne({ slug: c.slug }, { $setOnInsert: { ...c, order: i + 1, active: true } }, { upsert: true });
  }
  console.log(`Seeded ${brands.length} brands and ${categories.length} categories (existing ones untouched).`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });

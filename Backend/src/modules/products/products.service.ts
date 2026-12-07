import cloudinary from "../../config/cloudinary";
import { env } from "../../config/env";
import { badRequest, conflict, notFound } from "../../common/errors/AppError";
import { bumpProductsVersion } from "../../common/cache/cache";
import { revalidateWebsite } from "../../integrations/nextRevalidate";
import sanitizeSlug from "../../common/utils/slug";
import { Brand, Category } from "../catalog/catalog.model";
import Product from "./product.model";
import type { CreateInput, ListQuery, UpdateInput } from "./products.schema";

const MAX_IMAGES = 8;

// After any product change: make every cached product response unreachable, then tell the website.
const invalidateProducts = async () => {
  await bumpProductsVersion();
  void revalidateWebsite(["products"]);
};
type Uploaded = { url: string; cloudinaryId: string };

const paged = (items: unknown[], total: number, page: number, limit: number) => ({
  page,
  totalPages: Math.ceil(total / limit),
  totalItems: total,
  items,
});
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const destroyAll = (ids: string[]) => Promise.all(ids.map((id) => cloudinary.uploader.destroy(id).catch(() => {})));

// Uploads every file; if one fails, the ones already uploaded are removed again.
async function uploadAll(files: Express.Multer.File[]): Promise<Uploaded[]> {
  const done: Uploaded[] = [];
  try {
    for (const f of files) {
      const r = await cloudinary.uploader.upload(f.path, { folder: "anochem/products" });
      done.push({ url: r.secure_url, cloudinaryId: r.public_id });
    }
    return done;
  } catch (err) {
    await destroyAll(done.map((d) => d.cloudinaryId));
    throw err;
  }
}

async function findBrand(slug: string) {
  const brand = await Brand.findOne({ slug });
  if (!brand) throw badRequest("Unknown brand");
  return brand;
}
async function findCategory(slug: string) {
  const category = await Category.findOne({ slug });
  if (!category) throw badRequest("Unknown category");
  return category;
}

export const productService = {
  // ---------- public ----------
  async list(q: ListQuery) {
    const filter: Record<string, string> = {};
    if (q.brand) filter.brandSlug = q.brand;
    if (q.category) filter.categorySlug = q.category;
    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort({ [q.sort]: q.order === "asc" ? 1 : -1 })
        .skip((q.page - 1) * q.limit)
        .limit(q.limit),
      Product.countDocuments(filter),
    ]);
    return paged(items, total, q.page, q.limit);
  },

  // Name, brand or category contains the term (plain text, never a regex from the visitor).
  async search(term: string, q: ListQuery) {
    const re = new RegExp(escapeRegex(term), "i");
    const filter = { $or: [{ productName: re }, { brand: re }, { category: re }] };
    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort({ [q.sort]: q.order === "asc" ? 1 : -1 })
        .skip((q.page - 1) * q.limit)
        .limit(q.limit),
      Product.countDocuments(filter),
    ]);
    return paged(items, total, q.page, q.limit);
  },

  async bySlug(slug: string) {
    const product = await Product.findOne({ slug });
    if (!product) throw notFound("Product not found");
    return product;
  },

  async related(slug: string) {
    const current = await this.bySlug(slug);
    return Product.find({ categorySlug: current.categorySlug, slug: { $ne: slug } }).sort({ createdAt: -1 }).limit(5);
  },

  // Products launched within the last NEW_LAUNCH_DAYS days. They drop off by themselves, with no cleanup job.
  async newLaunches() {
    const since = new Date(Date.now() - env.NEW_LAUNCH_DAYS * 24 * 60 * 60 * 1000);
    return Product.find({ launchedAt: { $gte: since } }).sort({ launchedAt: -1 }).limit(8);
  },

  // ---------- admin ----------
  async create(data: CreateInput, files: Express.Multer.File[]) {
    if (files.length > MAX_IMAGES) throw badRequest(`A product can have at most ${MAX_IMAGES} images`);
    const [brand, category] = await Promise.all([findBrand(data.brandSlug), findCategory(data.categorySlug)]);

    const base = sanitizeSlug(data.productName) || "product";
    let slug = base;
    for (let n = 1; await Product.exists({ slug }); n++) slug = `${base}-${n}`;

    const images = await uploadAll(files);
    try {
      const product = await Product.create({
        productName: data.productName,
        description: data.description,
        brand: brand.name,
        brandSlug: brand.slug,
        category: category.name,
        categorySlug: category.slug,
        slug,
        images,
        coverImageIndex: images.length ? Math.min(data.coverImageIndex, images.length - 1) : undefined,
        launchedAt: data.isNewLaunch ? new Date() : undefined,
      });
      await invalidateProducts();
      return product;
    } catch (err) {
      await destroyAll(images.map((i) => i.cloudinaryId));
      throw err;
    }
  },

  async update(slug: string, data: UpdateInput, files: Express.Multer.File[]) {
    const product = await Product.findOne({ slug });
    if (!product) throw notFound("Product not found");

    if (data.productName) product.productName = data.productName; // the slug never changes
    if (data.description) product.description = data.description;
    if (data.brandSlug) {
      const brand = await findBrand(data.brandSlug);
      product.brand = brand.name;
      product.brandSlug = brand.slug;
    }
    if (data.categorySlug) {
      const category = await findCategory(data.categorySlug);
      product.category = category.name;
      product.categorySlug = category.slug;
    }

    if (data.isNewLaunch === true && !product.launchedAt) product.launchedAt = new Date();
    if (data.isNewLaunch === false) product.launchedAt = undefined;

    // images: drop the removed ones, add the new ones
    const toRemove = new Set(data.removeImages ?? []);
    const removedIds = product.images.filter((i) => toRemove.has(i.cloudinaryId)).map((i) => i.cloudinaryId);
    const kept = product.images.filter((i) => !toRemove.has(i.cloudinaryId));
    if (kept.length + files.length > MAX_IMAGES) throw badRequest(`A product can have at most ${MAX_IMAGES} images`);
    const added = await uploadAll(files);
    product.images = [...kept, ...added] as typeof product.images;
    if (data.coverImageIndex !== undefined) product.coverImageIndex = data.coverImageIndex; // the model fixes an out-of-range value

    try {
      await product.save();
    } catch (err) {
      await destroyAll(added.map((i) => i.cloudinaryId));
      throw err;
    }
    await destroyAll(removedIds); // only after the save worked
    await invalidateProducts();
    return product;
  },

  async remove(slug: string) {
    const product = await Product.findOne({ slug });
    if (!product) throw notFound("Product not found");
    await product.deleteOne();
    await destroyAll(product.images.map((i) => i.cloudinaryId));
    await invalidateProducts();
  },
};

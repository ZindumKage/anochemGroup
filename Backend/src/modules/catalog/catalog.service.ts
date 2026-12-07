import type { Model } from "mongoose";
import cloudinary from "../../config/cloudinary";
import { conflict, notFound } from "../../common/errors/AppError";
import { bumpProductsVersion, forget } from "../../common/cache/cache";
import { revalidateWebsite } from "../../integrations/nextRevalidate";
import Product from "../products/product.model";

// Any brand or category change clears the cached site data. A rename also changes product names, so products are refreshed too.
const invalidateSite = async (alsoProducts = false) => {
  await forget("site:core");
  if (alsoProducts) await bumpProductsVersion();
  void revalidateWebsite(alsoProducts ? ["site", "products"] : ["site"]);
};

export type CatalogConfig = {
  name: string;                            // "brand" | "category", used in messages
  model: Model<any>;
  imageField: "logo" | "image";
  productField: "brandSlug" | "categorySlug"; // how products point at this item
  folder: string;                          // Cloudinary folder
};

// One service for both brands and categories; they differ only by the config above.
export function makeCatalogService(cfg: CatalogConfig) {
  const idField = `${cfg.imageField}Id`;
  const upload = (file: Express.Multer.File) => cloudinary.uploader.upload(file.path, { folder: cfg.folder });
  const destroy = async (id?: string) => {
    if (id) await cloudinary.uploader.destroy(id).catch(() => {});
  };

  return {
    list: () => cfg.model.find().sort({ order: 1, name: 1 }), // admin: includes inactive
    listActive: () => cfg.model.find({ active: true }).sort({ order: 1, name: 1 }).lean(), // for the public /site endpoint

    async create(data: Record<string, unknown>, file?: Express.Multer.File) {
      if (await cfg.model.exists({ slug: data.slug })) throw conflict(`A ${cfg.name} with this slug already exists`);
      const img = file ? await upload(file) : null;
      const doc = await cfg.model.create({
        ...data,
        ...(img && { [cfg.imageField]: img.secure_url, [idField]: img.public_id }),
      });
      await invalidateSite();
      return doc;
    },

    async update(slug: string, data: Record<string, unknown>, file?: Express.Multer.File, removeImage = false) {
      const doc = await cfg.model.findOne({ slug });
      if (!doc) throw notFound(`${cfg.name} not found`);

      const renamed = typeof data.name === "string" && data.name !== doc.get("name");
      Object.assign(doc, data);
      const oldId = doc.get(idField) as string | undefined;
      if (file) {
        const img = await upload(file);
        doc.set(cfg.imageField, img.secure_url);
        doc.set(idField, img.public_id);
      } else if (removeImage) {
        doc.set(cfg.imageField, undefined);
        doc.set(idField, undefined);
      }
      await doc.save();
      if (file || removeImage) await destroy(oldId); // only after the save worked
      if (renamed) await Product.updateMany({ [cfg.productField]: slug }, { $set: { [cfg.name]: data.name } }); // keep product names in step
      await invalidateSite(renamed);
      return doc;
    },

    async remove(slug: string) {
      const doc = await cfg.model.findOne({ slug });
      if (!doc) throw notFound(`${cfg.name} not found`);
      const used = await Product.countDocuments({ [cfg.productField]: slug });
      if (used > 0) throw conflict(`In use by ${used} product${used === 1 ? "" : "s"}. Set it to inactive instead.`);
      await doc.deleteOne();
      await destroy(doc.get(idField) as string | undefined);
      await invalidateSite();
    },
  };
}

export type CatalogService = ReturnType<typeof makeCatalogService>;

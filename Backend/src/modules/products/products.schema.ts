import { z } from "zod";

// multipart forms send everything as strings, so booleans and numbers are converted here.
const flag = z.enum(["true", "false"]).transform((v) => v === "true");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugField = z.string().trim().toLowerCase().max(80).regex(SLUG, "Invalid slug");

// removeImages arrives as a JSON array of Cloudinary ids, e.g. '["anochem/products/abc"]'
const idList = z.string().transform((s, ctx) => {
  try {
    return z.array(z.string()).max(8).parse(JSON.parse(s));
  } catch {
    ctx.addIssue({ code: "custom", message: "removeImages must be a JSON array of image ids" });
    return z.NEVER;
  }
});

const productName = z.string().trim().min(1).max(150);
const description = z.string().trim().min(20, "Describe the product in at least 20 characters").max(2000);
const coverImageIndex = z.coerce.number().int().min(0).max(7);

export const createSchema = z.object({
  productName,
  description,
  brandSlug: slugField,
  categorySlug: slugField,
  isNewLaunch: flag.default(false),
  coverImageIndex: coverImageIndex.default(0),
});

export const updateSchema = z.object({
  productName: productName.optional(),
  description: description.optional(),
  brandSlug: slugField.optional(),
  categorySlug: slugField.optional(),
  isNewLaunch: flag.optional(),
  coverImageIndex: coverImageIndex.optional(),
  removeImages: idList.optional(),
});

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12), // capped
  brand: slugField.optional(),
  category: slugField.optional(),
  sort: z.enum(["createdAt", "productName"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const slugParam = z.object({ slug: slugField });
export const termParam = z.object({ term: z.string().trim().min(1).max(80) });

export type ListQuery = z.infer<typeof listQuery>;
export type CreateInput = z.infer<typeof createSchema>;
export type UpdateInput = z.infer<typeof updateSchema>;

import { z } from "zod";

// multipart forms send everything as strings, so booleans and numbers are converted here.
const flag = z.enum(["true", "false"]).transform((v) => v === "true");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const name = z.string().trim().min(1).max(80);
const tagline = z.string().trim().max(200);
const order = z.coerce.number().int().min(-1000).max(1000);

export const createSchema = z.object({
  name,
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(60)
    .regex(SLUG, "Use lowercase letters, numbers and hyphens"),
  tagline: tagline.default(""),
  order: order.default(0),
  active: flag.default(true),
});

// The slug cannot change after creation, so it is not accepted here.
export const updateSchema = z.object({
  name: name.optional(),
  tagline: tagline.optional(),
  order: order.optional(),
  active: flag.optional(),
  removeLogo: flag.optional(),
  removeImage: flag.optional(),
});

export const slugParam = z.object({ slug: z.string().regex(SLUG) });

import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const submitSchema = z.object({
  firstName: text(60).min(1),
  lastName: text(60).min(1),
  email: z.string().trim().toLowerCase().email().max(120),
  phoneNumber: text(30).optional(),
  productInterest: text(60).min(1), // the topic: "Product inquiry", "Orders and distribution", ...
  product: text(150).optional(),    // product name when the visitor came from a product page
  productName: text(150).optional(), // accepted too, for older callers
  productSlug: text(100).optional(),
  message: text(3000).min(5, "Please write a little more"),
});

export const inboxQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  unread: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
});

export const idParam = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id") });
export const readBody = z.object({ read: z.boolean() });

export type SubmitInput = z.infer<typeof submitSchema>;
export type InboxQuery = z.infer<typeof inboxQuery>;

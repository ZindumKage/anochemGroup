import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

// Social links: empty (hides the icon) or a web address. Blocks javascript: and similar.
const httpUrl = text(300).refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://");
// Images can only come from our own uploads.
const cloudinaryUrl = text(400).refine((v) => v === "" || v.startsWith("https://res.cloudinary.com/"), "Image must be uploaded through the admin");

export const TRUST_ICONS = ["map-pin", "award", "sparkles", "phone", "shield-check", "truck", "heart", "star"] as const;

export const companySchema = z.object({
  name: text(100).min(1),
  about: text(1000),
  address: text(300),
  phone: text(40),
  whatsapp: text(40),
  email: z.string().trim().email().or(z.literal("")),
  hours: text(120),
  socials: z.object({ facebook: httpUrl, twitter: httpUrl, youtube: httpUrl, instagram: httpUrl, pinterest: httpUrl }).partial(),
});

export const homeSchema = z.object({
  heroTitle: text(160),
  heroText: text(400),
  heroImage: cloudinaryUrl,
  trust: z.array(z.object({ icon: z.enum(TRUST_ICONS), title: text(60).min(1), text: text(120) })).max(6),
  heritage: z.object({
    year: text(20),
    heading: text(160),
    text: text(500),
    // null = the website shows brand and product-type counts automatically
    stats: z.array(z.object({ value: text(20).min(1), label: text(40).min(1) })).max(4).nullable(),
  }),
});

export const aboutSchema = z.object({
  title: text(100),
  intro: text(2000),
  sections: z.array(z.object({ heading: text(120).min(1), body: text(5000) })).max(12),
  seoTitle: text(70),
  seoDescription: text(160),
});

// PUT /admin/settings sends one or both sections; only the ones sent are replaced.
export const settingsSchema = z
  .object({ company: companySchema.optional(), home: homeSchema.optional() })
  .refine((v) => v.company || v.home, "Send company, home, or both");

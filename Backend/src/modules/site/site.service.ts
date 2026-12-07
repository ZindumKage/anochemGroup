import { forget, remember, TTL } from "../../common/cache/cache";
import { revalidateWebsite } from "../../integrations/nextRevalidate";
import { brandService, categoryService } from "../catalog/catalog.routes";
import { SITE_KEY, SiteSettings } from "./site.model";

const load = () => SiteSettings.findOne({ key: SITE_KEY }).lean();

export const siteService = {
  // Public, cached for 1 hour (cleared by every admin save).
  getSiteCore: () =>
    remember("site:core", TTL.DEFAULT, async () => {
      const [doc, brands, categories] = await Promise.all([load(), brandService.listActive(), categoryService.listActive()]);
      return {
        company: doc?.company ?? {},
        home: doc?.home ?? {},
        // only the fields the website uses (no database ids)
        brands: brands.map((b: any) => ({ slug: b.slug, name: b.name, tagline: b.tagline, logo: b.logo, order: b.order, active: b.active })),
        categories: categories.map((c: any) => ({ slug: c.slug, name: c.name, image: c.image, order: c.order, active: c.active })),
      };
    }),

  getAbout: () => remember("site:about", TTL.DEFAULT, async () => (await load())?.about ?? {}),

  // Admin: always fresh from the database, never cached.
  async getAboutFresh() {
    return (await load())?.about ?? {};
  },
  async getSettings() {
    const doc = await load();
    return { company: doc?.company ?? {}, home: doc?.home ?? {} };
  },

  async saveSettings(patch: { company?: unknown; home?: unknown }) {
    const $set: Record<string, unknown> = {};
    if (patch.company) $set.company = patch.company;
    if (patch.home) $set.home = patch.home;
    await SiteSettings.updateOne({ key: SITE_KEY }, { $set }, { upsert: true });
    await forget("site:core");
    void revalidateWebsite(["site"]);
    return this.getSettings();
  },

  async saveAbout(about: unknown) {
    await SiteSettings.updateOne({ key: SITE_KEY }, { $set: { about } }, { upsert: true });
    await forget("site:about");
    void revalidateWebsite(["site"]);
    return about;
  },
};

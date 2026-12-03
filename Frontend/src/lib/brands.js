// Brands are static for now. Match each slug to the `brandSlug` you add to the product schema.
export const BRANDS = [
  { slug: "karen-paris", name: "Karen Paris", tagline: "Lightening body lotions, shower gels and herbal hair care." },
  { slug: "adaure", name: "Adaure", tagline: "African-natural body oils and skincare for soft, radiant skin." },
  { slug: "medi-care", name: "Medi Care", tagline: "Shampoos, conditioners, creams and relaxers for everyday care." },
  { slug: "gold-olive", name: "Gold Olive", tagline: "Olive-based hair and skin essentials." },
  { slug: "sky", name: "Sky Hair Grow", tagline: "Formulas made to help hair grow long and strong." },
  { slug: "almond", name: "Almond", tagline: "Almond-enriched care for skin and hair." },
  { slug: "lutus", name: "Lutus", tagline: "Simple, dependable personal care." },
  { slug: "white-up", name: "White-Up", tagline: "Brightening care for an even, glowing tone." },
];
export const getBrand = (slug) => BRANDS.find((b) => b.slug === slug);

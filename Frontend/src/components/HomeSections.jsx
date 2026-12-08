import Link from "next/link";
import Image from "next/image";
import { Award, Bath, Droplets, Flower2, Hand, Heart, MapPin, Phone, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import Reveal from "@/components/Reveal";

const TRUST_ICONS = { "map-pin": MapPin, award: Award, sparkles: Sparkles, phone: Phone, "shield-check": ShieldCheck, truck: Truck, heart: Heart, star: Star };
function TrustIcon({ name }) {
  const Icon = TRUST_ICONS[name] ?? Sparkles;
  return <Icon size={20} />;
}
const ICONS = { "hair-cream": Sparkles, "body-cream": Heart, "face-cream": Flower2, lotions: Droplets, bath: Bath, soaps: Hand };

export function TrustStrip({ items }) {
  if (!items?.length) return null;
  return (
    <section className="border-b border-black/10 bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">
        {items.map(({ icon, title, text }, i) => (
          <li key={title + i} className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black text-gold"><TrustIcon name={icon} /></span>
            <span><span className="block font-semibold">{title}</span><span className="block text-sm text-black/60">{text}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CategoryTiles({ categories }) {
  return (
    <section className="bg-gold-soft">
      <Reveal className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-3xl font-bold sm:text-4xl">Shop by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = ICONS[c.slug] ?? Sparkles;
            return (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="lift flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center ring-1 ring-black/5">
                {c.image ? <Image src={c.image} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-black text-gold"><Icon size={24} /></span>}
                <span className="font-semibold">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

export function BrandCards({ brands }) {
  return (
    <section className="bg-white">
      <Reveal className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-3xl font-bold sm:text-4xl">Our brands</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <Link key={b.slug} href={`/products?brand=${b.slug}`} className="lift rounded-2xl bg-paper p-6 ring-1 ring-black/5">
              {b.logo ? <Image src={b.logo} alt={`${b.name} logo`} width={96} height={48} className="h-12 w-auto object-contain" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-gold font-display text-xl font-extrabold">{b.name[0]}</span>}
              <h3 className="mt-4 text-lg font-bold">{b.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-black/60">{b.tagline}</p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function Heritage({ brands, categories, heritage }) {
  const stat = "rounded-2xl bg-white p-6 ring-1 ring-black/5";
  return (
    <section className="bg-paper">
      <Reveal className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-start">
          <p className="font-display text-7xl font-extrabold text-gold-deep sm:text-8xl">{heritage.year}</p>
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">{heritage.heading}</h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              {heritage.text}
            </p>
            <Link href="/about" className="mt-6 inline-block border-b-2 border-gold pb-1 font-semibold hover:text-gold-deep">Read our story</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {(heritage.stats?.length ? heritage.stats : [{ value: brands.length, label: "brands" }, { value: categories.length, label: "product types" }]).slice(0, 4).map((s, i) => (
            <div key={i} className={stat}><p className="font-display text-5xl font-extrabold">{s.value}</p><p className="mt-1 text-black/60">{s.label}</p></div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

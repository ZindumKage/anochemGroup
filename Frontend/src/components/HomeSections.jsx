import Link from "next/link";
import { Award, Heart, MapPin, Phone, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import Reveal from "@/components/Reveal";
import { HOME } from "@/lib/home";
import Marquee, { STRIP_MIN } from "@/components/Marquee";
import { BrandSquare, CategorySquare } from "@/components/SquareCards";

const TRUST_ICONS = { "map-pin": MapPin, award: Award, sparkles: Sparkles, phone: Phone, "shield-check": ShieldCheck, truck: Truck, heart: Heart, star: Star };
function TrustIcon({ name }) {
  const Icon = TRUST_ICONS[name] ?? Sparkles;
  return <Icon size={20} />;
}
export function TrustStrip({ items = HOME.trust }) {
  if (!items?.length) return null;
  return (
    <section className="border-b border-black/10 bg-white">
      <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-10 gap-y-6 px-5 py-6">
        {items.map(({ icon, title, text }, i) => (
          <li key={title + i} className="flex w-[calc(50%-1.25rem)] flex-col items-center gap-2 text-center sm:w-auto sm:flex-row sm:gap-3 sm:text-left">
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
      <Reveal className="mx-auto max-w-7xl px-5 py-8 sm:py-10">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">Shop by category</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {categories.map((c) => <CategorySquare key={c.slug} category={c} />)}
        </div>
      </Reveal>
    </section>
  );
}

export function BrandCards({ brands }) {
  return (
    <section className="bg-white py-8 sm:py-10">
      <h2 className="px-5 text-center text-2xl font-bold sm:text-3xl">Our brands</h2>
      <div className="mt-6">
        {brands.length >= STRIP_MIN ? (
          <Marquee label="Our brands" items={brands.map((b) => ({ key: b.slug, node: <BrandSquare brand={b} /> }))} />
        ) : (
          <div className="flex flex-wrap justify-center gap-4 px-5">
            {brands.map((b) => <BrandSquare key={b.slug} brand={b} />)}
          </div>
        )}
      </div>
    </section>
  );
}

export function Heritage({ brands, categories, heritage = HOME.heritage }) {
  const stats = heritage.stats?.length
    ? heritage.stats
    : [{ value: brands.length, label: "brands" }, { value: categories.length, label: "product types" }];
  return (
    <section className="bg-paper">
      <Reveal className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-5 py-12 text-center sm:py-16 lg:flex-row lg:justify-between lg:text-left">
        <div className="flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-8 md:text-left">
          <p className="font-display text-7xl font-extrabold text-gold-deep sm:text-8xl">{heritage.year}</p>
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-4xl">{heritage.heading}</h2>
            <p className="mt-3 text-lg leading-relaxed text-black/70">{heritage.text}</p>
            <Link href="/about" className="mt-5 inline-block border-b-2 border-gold pb-1 font-semibold hover:text-gold-deep">Read our story</Link>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          {stats.slice(0, 4).map((s, i) => (
            <div key={i} className="w-36 rounded-2xl bg-white p-5 text-center ring-1 ring-black/5 sm:w-40">
              <p className="font-display text-4xl font-extrabold sm:text-5xl">{s.value}</p>
              <p className="mt-1 text-black/60">{s.label}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

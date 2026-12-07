import Link from "next/link";
import Image from "next/image";
import { Bath, Droplets, Flower2, Hand, Heart, Sparkles } from "lucide-react";

// One size for every card in Just launched, Shop by category and Our brands: an equal square.
export const SQUARE = "aspect-square w-36 sm:w-44";

const CATEGORY_ICONS = { "hair-cream": Sparkles, "body-cream": Heart, "face-cream": Flower2, lotions: Droplets, bath: Bath, soaps: Hand };

export function BrandSquare({ brand }) {
  return (
    <Link href={`/products?brand=${brand.slug}`} className={`lift flex ${SQUARE} flex-col rounded-2xl bg-paper p-2 text-center ring-1 ring-black/5`}>
      {/* the logo fills most of the square; the name sits under it */}
      <span className="relative min-h-0 flex-1 rounded-xl bg-white">
        {brand.logo ? (
          <Image src={brand.logo} alt={`${brand.name} logo`} fill sizes="176px" className="object-contain p-2" />
        ) : (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gold font-display text-2xl font-extrabold">{brand.name[0]}</span>
          </span>
        )}
      </span>
      <span className="truncate px-1 pt-2 text-sm font-bold">{brand.name}</span>
    </Link>
  );
}

export function CategorySquare({ category }) {
  const Icon = CATEGORY_ICONS[category.slug] ?? Sparkles;
  return (
    <Link href={`/products?category=${category.slug}`} className={`lift flex ${SQUARE} flex-col items-center justify-center gap-3 rounded-2xl bg-white p-3 text-center ring-1 ring-black/5`}>
      {category.image ? (
        <Image src={category.image} alt="" width={72} height={72} className="h-16 w-16 rounded-full object-cover sm:h-[72px] sm:w-[72px]" />
      ) : (
        <span className="grid h-16 w-16 place-items-center rounded-full bg-black text-gold sm:h-[72px] sm:w-[72px]"><Icon size={28} /></span>
      )}
      <span className="w-full truncate text-sm font-semibold sm:text-base">{category.name}</span>
    </Link>
  );
}

export function ProductSquare({ product, badge }) {
  const img = product.images?.[product.coverImageIndex ?? 0]?.url;
  return (
    <Link href={`/products/${product.slug}`} className={`lift flex ${SQUARE} flex-col rounded-2xl bg-white p-2 text-black ring-1 ring-black/5 hover:ring-gold`}>
      <span className="relative min-h-0 flex-1 rounded-xl bg-paper">
        {badge && <span className="absolute left-2 top-2 z-10 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold">{badge}</span>}
        {img && <Image src={img} alt="" fill sizes="176px" className="object-contain p-2" />}
      </span>
      <span className="truncate px-1 pt-2 text-sm font-semibold">{product.productName}</span>
      <span className="truncate px-1 text-xs text-black/50">{product.category}</span>
    </Link>
  );
}

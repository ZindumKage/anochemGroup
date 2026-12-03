import Link from "next/link";
import Image from "next/image";

export default function ProductCard({ product, badge }) {
  const img = product.images?.[product.coverImageIndex ?? 0]?.url;
  return (
    <Link href={`/products/${product.slug}`} className="group lift block rounded-xl bg-white text-black shadow-sm ring-1 ring-black/5 hover:ring-gold">
      <div className="relative aspect-square overflow-hidden rounded-t-xl bg-paper">
        {badge && <span className="absolute left-3 top-3 z-10 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-black shadow">{badge}</span>}
        {img && <Image src={img} alt={product.productName} fill sizes="(min-width:1024px) 22vw, 45vw" className="object-contain p-3 transition-transform duration-300 group-hover:scale-105" />}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.productName}</h3>
        <p className="mt-1 text-xs text-black/50">{product.category}</p>
      </div>
    </Link>
  );
}

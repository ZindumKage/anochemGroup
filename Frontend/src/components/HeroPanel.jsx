import Image from "next/image";

// Shown in the hero while there are no products to display (or the API is unreachable).
// With an image (set in admin), the image fills the panel instead.
export default function HeroPanel({ brand, image }) {
  if (image) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gold">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="(min-width:1024px) 55vw, 100vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl bg-gold p-8 text-black">
      <div
        aria-hidden
        className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-black/10"
      />
      <div
        aria-hidden
        className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-white/30"
      />

      <div className="relative flex w-full flex-col items-center justify-center text-center">
        <p className="font-display text-5xl font-extrabold leading-none sm:text-6xl">
          {brand ? brand.name : "Anochemical"}
        </p>

        <p className="mt-3 text-lg font-medium">
          {brand
            ? "Products coming soon"
            : "Skincare · Haircare · Personal care"}
        </p>
      </div>
    </div>
  );
}

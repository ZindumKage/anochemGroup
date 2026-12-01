// Shown in the hero while there are no products to display (or the API is unreachable).
export default function HeroPanel({ brand }) {
  return (
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl bg-gold p-8 text-black">
      <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-black/10" />
      <div aria-hidden className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-white/30" />
      <div className="relative text-center">
        <p className="font-display text-5xl font-extrabold leading-none sm:text-6xl">{brand ? brand.name : "Anochemical"}</p>
        <p className="mt-3 text-lg font-medium">{brand ? "Products coming soon" : "Skincare · Haircare · Personal care"}</p>
      </div>
    </div>
  );
}

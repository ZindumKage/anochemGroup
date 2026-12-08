import { Sparkles } from "lucide-react";
import { getNewLaunches } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";

// Home-page announcement of recently launched products.
// Renders nothing when there are none, so it never shows fake or empty content.
export default async function NewLaunches() {
  const products = (await getNewLaunches()).slice(0, 8);
  if (products.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-black text-white">
      <div aria-hidden className="absolute -top-24 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-gold/20 blur-3xl" />
      <Reveal className="relative mx-auto max-w-7xl px-5 py-16">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-black">
          <Sparkles size={16} className="motion-safe:animate-pulse" /> NEW LAUNCH
        </span>
        <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">Just launched</h2>
        <p className="mt-2 text-white/60">Our newest products.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p._id} product={p} badge="NEW" />)}
        </div>
      </Reveal>
    </section>
  );
}

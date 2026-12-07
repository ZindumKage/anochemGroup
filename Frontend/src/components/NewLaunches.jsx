import { Sparkles } from "lucide-react";
import { getNewLaunches } from "@/lib/api";
import Marquee, { STRIP_MIN } from "@/components/Marquee";
import { ProductSquare } from "@/components/SquareCards";

// Renders nothing when there are no recent launches, so it never shows an empty box.
export default async function NewLaunches() {
  const products = (await getNewLaunches()).slice(0, 12);
  if (products.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-black py-8 text-white sm:py-10">
      <div aria-hidden className="absolute -top-20 left-1/2 h-40 w-[36rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-bold text-black">
          <Sparkles size={14} className="motion-safe:animate-pulse" /> NEW LAUNCH
        </span>
        <h2 className="text-2xl font-extrabold sm:text-3xl">Just launched</h2>
      </div>

      <div className="relative mt-6">
        {products.length >= STRIP_MIN ? (
          <Marquee label="Just launched products" items={products.map((p) => ({ key: p._id, node: <ProductSquare product={p} badge="NEW" /> }))} />
        ) : (
          <div className="slide-in-right flex flex-wrap justify-center gap-4 px-5">
            {products.map((p) => <ProductSquare key={p._id} product={p} badge="NEW" />)}
          </div>
        )}
      </div>
    </section>
  );
}

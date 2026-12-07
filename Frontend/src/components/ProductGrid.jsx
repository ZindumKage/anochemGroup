import ProductCard from "@/components/ProductCard";

// Rows of equal-width cards, centered. With one, two or three products the row stays balanced
// instead of leaving empty columns on the right, and no card is bigger than the rest.
// size "hero" is the smaller card used in the home hero and the new-launch row.
const SIZES = {
  md: "w-[calc(50%-0.5rem)] sm:w-48 lg:w-52",
  hero: "w-[calc(50%-0.5rem)] sm:w-44",
};

export default function ProductGrid({ products, size = "md", badge }) {
  const solo = size === "hero" && products.length === 1; // a single card gets a little more room
  const width = solo ? "w-56 sm:w-64" : SIZES[size];
  return (
    <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
      {products.map((p) => (
        <div key={p._id} className={width}>
          <ProductCard product={p} badge={badge} />
        </div>
      ))}
    </div>
  );
}

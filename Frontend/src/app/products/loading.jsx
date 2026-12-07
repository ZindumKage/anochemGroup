// Shown while any /products page loads.
export default function Loading() {
  return (
    <>
      <section className="bg-black">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <div className="h-12 w-64 animate-pulse rounded-lg bg-white/10" />
          <div className="mt-6 h-16 w-72 animate-pulse rounded-xl bg-white/10" />
        </div>
      </section>
      <div
        className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-12 md:grid-cols-3 lg:grid-cols-4"
        aria-busy="true"
      >
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="animate-pulse rounded-xl ring-1 ring-black/5">
            <div className="aspect-square rounded-t-xl bg-paper" />
            <div className="space-y-2 p-3">
              <div className="h-4 w-3/4 rounded bg-paper" />
              <div className="h-3 w-1/3 rounded bg-paper" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

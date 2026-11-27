import Link from "next/link";

// extra: query string to keep on every link, e.g. "brand=adaure"
export default function Pagination({ basePath, page, totalPages, extra = "" }) {
  if (totalPages <= 1) return null;
  const href = (n) => `${basePath}?${extra ? extra + "&" : ""}page=${n}`;
  const btn = "rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold";
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-4">
      {page > 1 && <Link href={href(page - 1)} className={btn}>Previous</Link>}
      <span className="text-sm text-black/60">Page {page} of {totalPages}</span>
      {page < totalPages && <Link href={href(page + 1)} className={btn}>Next</Link>}
    </nav>
  );
}

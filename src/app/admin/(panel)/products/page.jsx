"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "react-toastify";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export default function ProductsAdmin() {
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0); // bump to reload after a delete
  const [res, setRes] = useState(null);

  useEffect(() => {
    let live = true;
    adminFetch(`/products?page=${page}&limit=15`)
      .then((d) => { if (live) setRes(d); })
      .catch((e) => toast.error(e.message));
    return () => { live = false; };
  }, [page, tick]);

  const loading = res?.page !== page;

  async function remove(p) {
    if (!window.confirm(`Delete "${p.productName}"? This cannot be undone.`)) return;
    try {
      await adminFetch(`/admin/products/${p.slug}`, { method: "DELETE" });
      toast.success("Product deleted");
      setTick((t) => t + 1);
    } catch (e) {
      toast.error(e.message);
    }
  }

  const btn = "rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold disabled:opacity-40";
  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">Products</h1>
        <Link href="/admin/products/new" className="flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-gold hover:text-black">
          <Plus size={16} />Add product
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-black/5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/10 text-black/60">
            <tr><th className="p-4">Product</th><th className="p-4">Brand</th><th className="p-4">Category</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="p-8 text-center text-black/50">Loading...</td></tr>}
            {!loading && res.items.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-black/50">No products yet.</td></tr>}
            {!loading && res.items.map((p) => {
              const img = p.images?.[p.coverImageIndex ?? 0]?.url;
              return (
                <tr key={p._id} className="border-b border-black/5 last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
                        {img && <Image src={img} alt="" fill sizes="48px" className="object-contain" />}
                      </span>
                      <span className="font-medium">{p.productName}{p.launchedAt && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-xs font-bold">NEW</span>}</span>
                    </div>
                  </td>
                  <td className="p-4">{p.brand || "-"}</td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/products/${p.slug}`} aria-label={`Edit ${p.productName}`} className="hover:text-gold-deep"><Pencil size={18} /></Link>
                      <button onClick={() => remove(p)} aria-label={`Delete ${p.productName}`} className="hover:text-red-600"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {res && res.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button className={btn} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm text-black/60">Page {page} of {res.totalPages}</span>
          <button className={btn} disabled={page >= res.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

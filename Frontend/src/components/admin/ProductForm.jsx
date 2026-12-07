"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { adminFetch } from "@/lib/adminApi";

const MAX_IMAGES = 8;
const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";
const label = "mb-1.5 block text-sm font-medium";
const Req = () => <span className="text-red-600"> *</span>;

// Create when `product` is missing, edit otherwise. In both cases images can be added, removed and the cover chosen.
export default function ProductForm({ brands, categories, product }) {
  const router = useRouter();
  const editing = Boolean(product);

  // existing images (edit only). "removed" ones are deleted when you save.
  const [existing, setExisting] = useState(() => (product?.images ?? []).map((i) => ({ ...i, removed: false })));
  const [added, setAdded] = useState([]); // new files: [{ file, url }]
  const [coverKey, setCoverKey] = useState(() => {
    const cover = product?.images?.[product.coverImageIndex ?? 0];
    return cover ? `e:${cover.cloudinaryId}` : "";
  });
  const [busy, setBusy] = useState(false);
  const blobUrls = useRef([]);

  // The final list is what will be saved: kept existing images first, then the new ones.
  const finalList = [
    ...existing.filter((e) => !e.removed).map((e) => ({ key: `e:${e.cloudinaryId}`, url: e.url })),
    ...added.map((a) => ({ key: `n:${a.url}`, url: a.url })),
  ];
  const coverIndex = Math.max(0, finalList.findIndex((i) => i.key === coverKey)); // falls back to the first image

  function pick(e) {
    const room = MAX_IMAGES - finalList.length;
    const chosen = Array.from(e.target.files).slice(0, Math.max(room, 0));
    if (e.target.files.length > room) toast.info(`A product can have at most ${MAX_IMAGES} images.`);
    const next = chosen.map((file) => ({ file, url: URL.createObjectURL(file) }));
    blobUrls.current.push(...next.map((n) => n.url));
    setAdded((prev) => [...prev, ...next]);
    e.target.value = ""; // so the same file can be picked again
  }

  function dropNew(url) {
    URL.revokeObjectURL(url);
    setAdded((prev) => prev.filter((a) => a.url !== url));
  }

  const toggleRemove = (id) => setExisting((prev) => prev.map((x) => (x.cloudinaryId === id ? { ...x, removed: !x.removed } : x)));

  async function onSubmit(e) {
    e.preventDefault();
    if (finalList.length === 0) return toast.error("Add at least one image.");

    const f = new FormData(e.currentTarget);
    const body = new FormData();
    ["productName", "brandSlug", "categorySlug", "description"].forEach((k) => body.set(k, f.get(k) ?? ""));
    body.set("category", categories.find((c) => c.slug === f.get("categorySlug"))?.name ?? ""); // older backend versions read the name
    body.set("isNewLaunch", f.get("isNewLaunch") ? "true" : "false");
    body.set("coverImageIndex", String(coverIndex)); // position in the final list
    added.forEach((a) => body.append("images", a.file));
    const removeIds = existing.filter((x) => x.removed).map((x) => x.cloudinaryId);
    if (editing && removeIds.length) body.set("removeImages", JSON.stringify(removeIds));

    setBusy(true);
    try {
      await adminFetch(editing ? `/admin/products/${product.slug}` : "/admin/products", { method: editing ? "PUT" : "POST", body });
      blobUrls.current.forEach((u) => URL.revokeObjectURL(u));
      toast.success(editing ? "Product updated" : "Product created");
      router.push("/admin/products");
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  const tile = (key) => `relative h-24 w-24 overflow-hidden rounded-lg bg-paper ring-2 ${finalList[coverIndex]?.key === key ? "ring-gold" : "ring-transparent"}`;
  const small = "text-xs underline hover:text-red-600";

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8">
      <div>
        <label className={label} htmlFor="productName">Product name<Req /></label>
        <input id="productName" name="productName" required defaultValue={product?.productName} className={field} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="brandSlug">Brand<Req /></label>
          <select id="brandSlug" name="brandSlug" required defaultValue={product?.brandSlug ?? ""} className={field}>
            <option value="" disabled>Choose a brand</option>
            {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="categorySlug">Category<Req /></label>
          <select id="categorySlug" name="categorySlug" required defaultValue={product?.categorySlug ?? ""} className={field}>
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="description">Description<Req /></label>
        <textarea id="description" name="description" rows={5} required minLength={20} defaultValue={product?.description} className={field} />
        <p className="mt-1 text-xs text-black/50">At least 20 characters.</p>
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-gold-soft px-4 py-3">
        <input type="checkbox" name="isNewLaunch" defaultChecked={Boolean(product?.launchedAt)} className="h-5 w-5 accent-black" />
        <span><span className="font-semibold">New launch</span><span className="block text-sm text-black/60">Shows in the home page &quot;Just launched&quot; strip for 4 months.</span></span>
      </label>

      <div>
        <span className={label}>Images ({finalList.length}/{MAX_IMAGES})<Req /></span>
        <div className="flex flex-wrap gap-4">
          {existing.map((x) => {
            const key = `e:${x.cloudinaryId}`;
            return (
              <div key={x.cloudinaryId} className="w-24">
                <div className={`${tile(key)} ${x.removed ? "opacity-30" : ""}`}>
                  <Image src={x.url} alt="" fill sizes="96px" className="object-contain p-1" />
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  {x.removed ? null : (
                    <label className="flex items-center gap-1 text-xs"><input type="radio" name="cover" checked={finalList[coverIndex]?.key === key} onChange={() => setCoverKey(key)} />Cover</label>
                  )}
                  <button type="button" onClick={() => toggleRemove(x.cloudinaryId)} className={small}>{x.removed ? "Undo" : "Remove"}</button>
                </div>
              </div>
            );
          })}
          {added.map((a) => {
            const key = `n:${a.url}`;
            return (
              <div key={a.url} className="w-24">
                <div className={tile(key)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.url} alt="" className="h-full w-full object-contain p-1" />
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <label className="flex items-center gap-1 text-xs"><input type="radio" name="cover" checked={finalList[coverIndex]?.key === key} onChange={() => setCoverKey(key)} />Cover</label>
                  <button type="button" onClick={() => dropNew(a.url)} className={small}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>

        {finalList.length < MAX_IMAGES && (
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pick}
            className="mt-4 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-5 file:py-2.5 file:font-semibold file:text-white hover:file:bg-gold hover:file:text-black" />
        )}
        <p className="mt-2 text-sm text-black/50">JPG, PNG or WebP, up to 5MB each. Choose which image is the cover. Removed images are deleted when you save.</p>
      </div>

      <div className="flex gap-3 pt-2">
        <button disabled={busy} className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
          {busy ? "Saving..." : editing ? "Save changes" : "Create product"}
        </button>
        <Link href="/admin/products" className="rounded-full px-8 py-3 font-semibold ring-1 ring-black/15 hover:ring-black">Cancel</Link>
      </div>
    </form>
  );
}

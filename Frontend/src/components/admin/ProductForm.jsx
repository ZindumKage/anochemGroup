"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { adminFetch } from "@/lib/adminApi";

const field =
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";
const label = "mb-1.5 block text-sm font-medium";

// Create when `product` is missing, edit otherwise.
export default function ProductForm({ brands, categories, product }) {
  const router = useRouter();
  const editing = Boolean(product);
  const [files, setFiles] = useState([]); // [{ file, url }] new uploads (create only)
  const [cover, setCover] = useState(0);
  const [busy, setBusy] = useState(false);

  function pick(e) {
    files.forEach((f) => URL.revokeObjectURL(f.url));
    setFiles(
      Array.from(e.target.files)
        .slice(0, 8)
        .map((file) => ({ file, url: URL.createObjectURL(file) })),
    );
    setCover(0);
  }

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = new FormData();
    ["productName", "brandSlug", "categorySlug", "description"].forEach((k) =>
      body.set(k, f.get(k) ?? ""),
    );
    body.set(
      "category",
      categories.find((c) => c.slug === f.get("categorySlug"))?.name ?? "",
    ); // current backend reads the name
    body.set("isNewLaunch", f.get("isNewLaunch") ? "true" : "false");
    if (!editing) {
      body.set("coverImageIndex", String(cover));
      files.forEach((x) => body.append("images", x.file));
    }
    setBusy(true);
    try {
      await adminFetch(
        editing ? `/admin/products/${product.slug}` : "/admin/products",
        { method: editing ? "PUT" : "POST", body },
      );
      toast.success(editing ? "Product updated" : "Product created");
      router.push("/admin/products");
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8"
    >
      <div>
        <label className={label} htmlFor="productName">
          Product name
        </label>
        <input
          id="productName"
          name="productName"
          required
          defaultValue={product?.productName}
          className={field}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="brandSlug">
            Brand
          </label>
          <select
            id="brandSlug"
            name="brandSlug"
            required
            defaultValue={product?.brandSlug ?? ""}
            className={field}
          >
            <option value="" disabled>
              Choose a brand
            </option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="categorySlug">
            Category
          </label>
          <select
            id="categorySlug"
            name="categorySlug"
            required
            defaultValue={product?.categorySlug ?? ""}
            className={field}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="description">
          Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          required
          minLength={20}
          defaultValue={product?.description}
          className={field}
        />
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-gold-soft px-4 py-3">
        <input
          type="checkbox"
          name="isNewLaunch"
          defaultChecked={Boolean(product?.launchedAt)}
          className="h-5 w-5 accent-black"
        />
        <span>
          <span className="font-semibold">New launch</span>
          <span className="block text-sm text-black/60">
            Shows in the home page &quot;Just launched&quot; section for 4
            months.
          </span>
        </span>
      </label>

      <div>
        <span className={label}>Images</span>
        {editing ? (
          <>
            <div className="flex flex-wrap gap-3">
              {product.images?.map((img) => (
                <span
                  key={img.url}
                  className="relative h-24 w-24 overflow-hidden rounded-lg bg-paper"
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm text-black/50">
              Adding or removing images on an existing product needs a backend
              update (it is on the checklist).
            </p>
          </>
        ) : (
          <>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={pick}
              className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-5 file:py-2.5 file:font-semibold file:text-white hover:file:bg-gold hover:file:text-black"
            />
            <p className="mt-2 text-sm text-black/50">
              Up to 8 images. Choose which one is the cover.
            </p>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {files.map((x, i) => (
                  <label
                    key={x.url}
                    className={`cursor-pointer rounded-lg p-1 ring-2 ${cover === i ? "ring-gold" : "ring-transparent"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={x.url}
                      alt=""
                      className="h-24 w-24 rounded-md bg-paper object-contain"
                    />
                    <span className="mt-1 flex items-center gap-1.5 text-xs">
                      <input
                        type="radio"
                        name="cover"
                        checked={cover === i}
                        onChange={() => setCover(i)}
                      />
                      Cover
                    </span>
                  </label>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          disabled={busy}
          className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60"
        >
          {busy ? "Saving..." : editing ? "Save changes" : "Create product"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-full px-8 py-3 font-semibold ring-1 ring-black/15 hover:ring-black"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

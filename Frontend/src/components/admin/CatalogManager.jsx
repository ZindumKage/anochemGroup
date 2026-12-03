"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none disabled:bg-paper disabled:text-black/50";
const label = "mb-1.5 block text-sm font-medium";
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// config: { kind: "brands" | "categories", title, singular, imageField: "logo" | "image", hasTagline }
function ItemForm({ config, item, onDone, onCancel }) {
  const editing = Boolean(item);
  const [busy, setBusy] = useState(false);
  const current = item?.[config.imageField];
  const cap = config.imageField[0].toUpperCase() + config.imageField.slice(1);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const body = new FormData();
    body.set("name", name);
    body.set("slug", editing ? item.slug : String(f.get("slug") || "").trim() || slugify(name));
    if (config.hasTagline) body.set("tagline", String(f.get("tagline") ?? ""));
    body.set("order", String(Number(f.get("order")) || 0));
    body.set("active", f.get("active") ? "true" : "false");
    const file = f.get("file");
    if (file && file.size > 0) body.set(config.imageField, file);
    if (f.get("removeImage")) body.set(`remove${cap}`, "true");

    setBusy(true);
    try {
      await adminFetch(editing ? `/admin/${config.kind}/${item.slug}` : `/admin/${config.kind}`, { method: editing ? "PUT" : "POST", body });
      toast.success(`${config.singular} saved`);
      onDone();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8">
      <h2 className="text-xl font-bold">{editing ? `Edit ${item.name}` : `Add ${config.singular.toLowerCase()}`}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="name">Name</label>
          <input id="name" name="name" required defaultValue={item?.name} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="slug">Slug</label>
          <input id="slug" name="slug" disabled={editing} defaultValue={item?.slug} placeholder="Leave blank to create from the name" className={field} />
          {editing && <p className="mt-1 text-xs text-black/50">The slug cannot change after creation.</p>}
        </div>
      </div>
      {config.hasTagline && (
        <div>
          <label className={label} htmlFor="tagline">Tagline</label>
          <input id="tagline" name="tagline" defaultValue={item?.tagline} className={field} />
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="order">Display order</label>
          <input id="order" name="order" type="number" defaultValue={item?.order ?? 0} className={field} />
        </div>
        <label className="flex items-center gap-3 self-end rounded-xl bg-gold-soft px-4 py-3">
          <input type="checkbox" name="active" defaultChecked={item ? item.active !== false : true} className="h-5 w-5 accent-black" />
          <span className="font-semibold">Active (shown on the site)</span>
        </label>
      </div>
      <div>
        <label className={label} htmlFor="file">{cap}</label>
        {current && (
          <div className="mb-3 flex items-center gap-4">
            <span className="relative h-16 w-16 overflow-hidden rounded-lg bg-paper"><Image src={current} alt="" fill sizes="64px" className="object-contain" /></span>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" />Remove current {config.imageField}</label>
          </div>
        )}
        <input id="file" name="file" type="file" accept="image/*" className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-5 file:py-2.5 file:font-semibold file:text-white hover:file:bg-gold hover:file:text-black" />
        <p className="mt-2 text-sm text-black/50">Optional. Choosing a new file replaces the current one.</p>
      </div>
      <div className="flex gap-3 pt-2">
        <button disabled={busy} className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">{busy ? "Saving..." : "Save"}</button>
        <button type="button" onClick={onCancel} className="rounded-full px-8 py-3 font-semibold ring-1 ring-black/15 hover:ring-black">Cancel</button>
      </div>
    </form>
  );
}

export default function CatalogManager({ config }) {
  const [items, setItems] = useState(null);
  const [tick, setTick] = useState(0);
  const [form, setForm] = useState(null); // null | "new" | an item

  useEffect(() => {
    let live = true;
    adminFetch(`/admin/${config.kind}`)
      .then((d) => { if (live) setItems(Array.isArray(d) ? d : d?.items ?? []); })
      .catch((e) => toast.error(e.message));
    return () => { live = false; };
  }, [config.kind, tick]);

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await adminFetch(`/admin/${config.kind}/${item.slug}`, { method: "DELETE" });
      toast.success("Deleted");
      setTick((t) => t + 1);
    } catch (e) {
      toast.error(e.message); // the backend explains when it is still in use
    }
  }

  const sorted = items ? [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : [];
  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">{config.title}</h1>
        {!form && (
          <button onClick={() => setForm("new")} className="flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-gold hover:text-black">
            <Plus size={16} />Add {config.singular.toLowerCase()}
          </button>
        )}
      </div>

      {form && (
        <ItemForm key={form === "new" ? "new" : form.slug} config={config} item={form === "new" ? null : form}
          onCancel={() => setForm(null)} onDone={() => { setForm(null); setTick((t) => t + 1); }} />
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-black/5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/10 text-black/60">
            <tr><th className="p-4">{config.singular}</th><th className="p-4">Slug</th><th className="p-4">Order</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {!items && <tr><td colSpan={5} className="p-8 text-center text-black/50">Loading...</td></tr>}
            {items && sorted.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-black/50">Nothing here yet.</td></tr>}
            {sorted.map((it) => {
              const img = it[config.imageField];
              return (
                <tr key={it.slug} className="border-b border-black/5 last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gold font-bold">
                        {img ? <Image src={img} alt="" fill sizes="40px" className="object-contain bg-white" /> : it.name[0]}
                      </span>
                      <span className="font-medium">{it.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-black/60">{it.slug}</td>
                  <td className="p-4">{it.order ?? 0}</td>
                  <td className="p-4">{it.active === false ? <span className="text-black/40">Hidden</span> : "Active"}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setForm(it)} aria-label={`Edit ${it.name}`} className="hover:text-gold-deep"><Pencil size={18} /></button>
                      <button onClick={() => remove(it)} aria-label={`Delete ${it.name}`} className="hover:text-red-600"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

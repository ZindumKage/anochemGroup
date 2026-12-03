"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { HOME, TRUST_ICON_KEYS } from "@/lib/home";

const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";
const label = "mb-1.5 block text-sm font-medium";
const withIds = (list) => list.map((t) => ({ ...t, id: crypto.randomUUID() }));

function HomeForm({ initial }) {
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const setHeritage = (k, v) => setF((p) => ({ ...p, heritage: { ...p.heritage, [k]: v } }));
  const setItem = (id, k, v) => setF((p) => ({ ...p, trust: p.trust.map((t) => (t.id === id ? { ...t, [k]: v } : t)) }));
  const add = () => setF((p) => ({ ...p, trust: [...p.trust, { id: crypto.randomUUID(), icon: "sparkles", title: "", text: "" }] }));
  const remove = (id) => setF((p) => ({ ...p, trust: p.trust.filter((t) => t.id !== id) }));
  const move = (i, d) => setF((p) => {
    const a = [...p.trust];
    const j = i + d;
    if (j < 0 || j >= a.length) return p;
    [a[i], a[j]] = [a[j], a[i]];
    return { ...p, trust: a };
  });

  const setStat = (id, k, v) => setF((p) => ({ ...p, stats: p.stats.map((s) => (s.id === id ? { ...s, [k]: v } : s)) }));
  const addStat = () => setF((p) => ({ ...p, stats: [...p.stats, { id: crypto.randomUUID(), value: "", label: "" }] }));
  const removeStat = (id) => setF((p) => ({ ...p, stats: p.stats.filter((s) => s.id !== id) }));

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.set("image", file);
    setUploading(true);
    try {
      const { url } = await adminFetch("/admin/upload", { method: "POST", body });
      set("heroImage", url);
      toast.success("Image uploaded. Save to publish it.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const home = {
      heroTitle: f.heroTitle.trim(), heroText: f.heroText.trim(), heroImage: f.heroImage,
      heritage: {
        year: f.heritage.year.trim(), heading: f.heritage.heading.trim(), text: f.heritage.text.trim(),
        stats: f.statsAuto ? null : f.stats.filter((s) => s.value.trim() && s.label.trim()).map((s) => ({ value: s.value.trim(), label: s.label.trim() })),
      },
      trust: f.trust.filter((t) => t.title.trim()).map((t) => ({ icon: t.icon, title: t.title.trim(), text: t.text.trim() })),
    };
    setBusy(true);
    try {
      await adminFetch("/admin/settings", { method: "PUT", json: { home } });
      toast.success("Home page saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const icon = "rounded-full p-2 hover:bg-paper disabled:opacity-30";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-8 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8">
      <section className="space-y-5">
        <h2 className="text-lg font-bold">Hero (top of the home page)</h2>
        <div>
          <label className={label} htmlFor="heroTitle">Headline</label>
          <input id="heroTitle" value={f.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="heroText">Text under the headline</label>
          <textarea id="heroText" rows={3} value={f.heroText} onChange={(e) => set("heroText", e.target.value)} className={field} />
        </div>
        <div>
          <span className={label}>Hero image (shown when there are no products to display)</span>
          {f.heroImage && (
            <div className="mb-3 flex items-center gap-4">
              <span className="relative h-20 w-32 overflow-hidden rounded-lg bg-paper"><Image src={f.heroImage} alt="" fill sizes="128px" className="object-cover" /></span>
              <button type="button" onClick={() => set("heroImage", "")} className="text-sm underline hover:text-red-600">Remove image</button>
            </div>
          )}
          <input type="file" accept="image/*" onChange={upload} disabled={uploading} className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-5 file:py-2.5 file:font-semibold file:text-white hover:file:bg-gold hover:file:text-black" />
          {uploading && <p className="mt-2 text-sm text-black/50">Uploading...</p>}
        </div>
      </section>

      <section className="space-y-4 border-t border-black/10 pt-6">
        <h2 className="text-lg font-bold">Trust strip</h2>
        <p className="text-sm text-black/50">Short claims under the hero. Only add things that are true. Leave it empty to hide the strip.</p>
        {f.trust.map((t, i) => (
          <div key={t.id} className="grid gap-2 rounded-xl bg-paper p-3 sm:grid-cols-[9rem_1fr_1fr_auto] sm:items-center">
            <select aria-label="Icon" value={t.icon} onChange={(e) => setItem(t.id, "icon", e.target.value)} className={field}>
              {TRUST_ICON_KEYS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
            </select>
            <input aria-label="Title" placeholder="Title" value={t.title} onChange={(e) => setItem(t.id, "title", e.target.value)} className={field} />
            <input aria-label="Text" placeholder="Short text" value={t.text} onChange={(e) => setItem(t.id, "text", e.target.value)} className={field} />
            <div className="flex">
              <button type="button" className={icon} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={18} /></button>
              <button type="button" className={icon} disabled={i === f.trust.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={18} /></button>
              <button type="button" className={`${icon} hover:text-red-600`} onClick={() => remove(t.id)} aria-label="Remove"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
        {f.trust.length < 6 && (
          <button type="button" onClick={add} className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold"><Plus size={16} />Add item</button>
        )}
      </section>

      <section className="space-y-5 border-t border-black/10 pt-6">
        <h2 className="text-lg font-bold">Heritage section</h2>
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <div>
            <label className={label} htmlFor="year">Big number or year</label>
            <input id="year" value={f.heritage.year} onChange={(e) => setHeritage("year", e.target.value)} className={field} />
          </div>
          <div>
            <label className={label} htmlFor="heading">Heading</label>
            <input id="heading" value={f.heritage.heading} onChange={(e) => setHeritage("heading", e.target.value)} className={field} />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="htext">Text</label>
          <textarea id="htext" rows={3} value={f.heritage.text} onChange={(e) => setHeritage("text", e.target.value)} className={field} />
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={f.statsAuto} onChange={(e) => set("statsAuto", e.target.checked)} className="h-5 w-5 accent-black" />
            <span className="font-semibold">Show the brand and product-type counts automatically</span>
          </label>
          {!f.statsAuto && (
            <>
              <p className="text-sm text-black/50">Your own numbers shown beside the text, for example 35+ and years in business. Up to 4.</p>
              {f.stats.map((s) => (
                <div key={s.id} className="grid gap-2 rounded-xl bg-paper p-3 sm:grid-cols-[8rem_1fr_auto] sm:items-center">
                  <input aria-label="Number" placeholder="35+" value={s.value} onChange={(e) => setStat(s.id, "value", e.target.value)} className={field} />
                  <input aria-label="Label" placeholder="years in business" value={s.label} onChange={(e) => setStat(s.id, "label", e.target.value)} className={field} />
                  <button type="button" onClick={() => removeStat(s.id)} aria-label="Remove" className="rounded-full p-2 hover:bg-white hover:text-red-600"><Trash2 size={18} /></button>
                </div>
              ))}
              {f.stats.length < 4 && (
                <button type="button" onClick={addStat} className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold"><Plus size={16} />Add stat</button>
              )}
            </>
          )}
        </div>
      </section>

      <button disabled={busy || uploading} className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
        {busy ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

export default function HomeAdmin() {
  const [initial, setInitial] = useState(null);

  useEffect(() => {
    let live = true;
    adminFetch("/admin/settings")
      .then((d) => d?.home)
      .catch((e) => { toast.error(e.message); return null; })
      .then((h) => {
        if (!live) return;
        setInitial({
          ...HOME, ...h,
          heritage: { ...HOME.heritage, ...h?.heritage },
          trust: withIds(Array.isArray(h?.trust) ? h.trust : HOME.trust),
          statsAuto: !(Array.isArray(h?.heritage?.stats) && h.heritage.stats.length > 0),
          stats: withIds(Array.isArray(h?.heritage?.stats) ? h.heritage.stats : []),
        });
      });
    return () => { live = false; };
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">Home page</h1>
      {initial ? <HomeForm initial={initial} /> : <p className="mt-6 text-black/50">Loading...</p>}
    </div>
  );
}

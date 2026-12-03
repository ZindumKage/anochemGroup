"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";
const label = "mb-1.5 block text-sm font-medium";
const newSection = () => ({ id: crypto.randomUUID(), heading: "", body: "" });

function AboutForm({ initial }) {
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const setSection = (id, k, v) => setF((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, [k]: v } : s)) }));
  const add = () => setF((p) => ({ ...p, sections: [...p.sections, newSection()] }));
  const remove = (id) => setF((p) => ({ ...p, sections: p.sections.filter((s) => s.id !== id) }));
  const move = (i, d) => setF((p) => {
    const a = [...p.sections];
    const j = i + d;
    if (j < 0 || j >= a.length) return p;
    [a[i], a[j]] = [a[j], a[i]];
    return { ...p, sections: a };
  });

  async function onSubmit(e) {
    e.preventDefault();
    const payload = {
      title: f.title.trim(), intro: f.intro.trim(), seoTitle: f.seoTitle.trim(), seoDescription: f.seoDescription.trim(),
      sections: f.sections.filter((s) => s.heading.trim() || s.body.trim()).map((s) => ({ heading: s.heading.trim(), body: s.body.trim() })),
    };
    setBusy(true);
    try {
      await adminFetch("/admin/about", { method: "PUT", json: payload });
      toast.success("About page saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const icon = "rounded-full p-2 hover:bg-paper disabled:opacity-30";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8">
      <div>
        <label className={label} htmlFor="title">Page title</label>
        <input id="title" value={f.title} onChange={(e) => set("title", e.target.value)} className={field} />
      </div>
      <div>
        <label className={label} htmlFor="intro">Introduction</label>
        <textarea id="intro" rows={4} value={f.intro} onChange={(e) => set("intro", e.target.value)} placeholder="Leave blank to use the company about text" className={field} />
      </div>

      <div className="space-y-4 border-t border-black/10 pt-5">
        <h2 className="text-lg font-bold">Sections</h2>
        {f.sections.map((s, i) => (
          <div key={s.id} className="space-y-3 rounded-xl bg-paper p-4">
            <div className="flex items-center gap-2">
              <input aria-label="Section heading" placeholder="Heading" value={s.heading} onChange={(e) => setSection(s.id, "heading", e.target.value)} className={field} />
              <button type="button" className={icon} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={18} /></button>
              <button type="button" className={icon} disabled={i === f.sections.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={18} /></button>
              <button type="button" className={`${icon} hover:text-red-600`} onClick={() => remove(s.id)} aria-label="Remove section"><Trash2 size={18} /></button>
            </div>
            <textarea aria-label="Section text" rows={5} placeholder="Text. Leave a blank line between paragraphs." value={s.body} onChange={(e) => setSection(s.id, "body", e.target.value)} className={field} />
          </div>
        ))}
        <button type="button" onClick={add} className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold"><Plus size={16} />Add section</button>
      </div>

      <div className="space-y-4 border-t border-black/10 pt-5">
        <h2 className="text-lg font-bold">Search engines (SEO)</h2>
        <div>
          <label className={label} htmlFor="seoTitle">SEO title</label>
          <input id="seoTitle" value={f.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="seoDescription">SEO description</label>
          <textarea id="seoDescription" rows={2} value={f.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={field} />
        </div>
      </div>

      <button disabled={busy} className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
        {busy ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

export default function AboutAdmin() {
  const [initial, setInitial] = useState(null);

  useEffect(() => {
    let live = true;
    adminFetch("/admin/about")
      .catch((e) => { toast.error(e.message); return null; })
      .then((d) => {
        if (!live) return;
        setInitial({
          title: d?.title ?? "About us", intro: d?.intro ?? "", seoTitle: d?.seoTitle ?? "", seoDescription: d?.seoDescription ?? "",
          sections: (d?.sections ?? []).map((s) => ({ id: crypto.randomUUID(), heading: s.heading ?? "", body: s.body ?? "" })),
        });
      });
    return () => { live = false; };
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">About page</h1>
      {initial ? <AboutForm initial={initial} /> : <p className="mt-6 text-black/50">Loading...</p>}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";

const MODES = [
  { slug: "brand", name: "Brand" },
  { slug: "category", name: "Category" },
];

// The chosen filter lives in the URL (?brand= or ?category=).
const href = (key, value) => (key && value ? `/products?${key}=${value}` : "/products");

function Dropdown({ label, placeholder, value, allLabel, options, onSelect, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (slug) => { setOpen(false); onSelect(slug); };
  const selected = options.find((o) => o.slug === value);
  const item = (on) =>
    `flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
      on ? "bg-gold font-semibold text-black" : "hover:bg-paper"
    }`;

  return (
    <div ref={ref} className="relative w-full sm:w-72">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-left transition hover:bg-white/15"
      >
        <span>
          <span className="block text-xs text-white/50">{label}</span>
          <span className={`block font-medium ${selected ? "text-gold" : ""}`}>{selected ? selected.name : placeholder}</span>
        </span>
        <ChevronDown size={18} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul className="absolute inset-x-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-xl bg-white p-2 text-black shadow-2xl ring-1 ring-black/10">
          {allLabel && (
            <li>
              <button type="button" onClick={() => choose(null)} className={item(!value)}>
                {allLabel}{!value && <Check size={16} />}
              </button>
            </li>
          )}
          {options.map((o) => (
            <li key={o.slug}>
              <button type="button" onClick={() => choose(o.slug)} className={item(value === o.slug)}>
                {o.name}{value === o.slug && <Check size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ProductFilters({ brand, category, brands, categories }) {
  const router = useRouter();
  const [mode, setMode] = useState(brand ? "brand" : category ? "category" : null);
  const [fresh, setFresh] = useState(false); // true right after the visitor picks a mode, so the list opens itself

  const chooseMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setFresh(true);
    if (brand || category) router.push("/products"); // switching mode clears the old filter
  };
  const clear = () => { setMode(null); setFresh(false); router.push("/products"); };

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
      <Dropdown label="Search by" placeholder="Brand or category" value={mode} options={MODES} onSelect={chooseMode} />

      {mode === "brand" && (
        <Dropdown key="brand" label="Brand" placeholder="All brands" allLabel="All brands" value={brand} options={brands}
          defaultOpen={fresh} onSelect={(b) => router.push(href("brand", b))} />
      )}
      {mode === "category" && (
        <Dropdown key="category" label="Category" placeholder="All categories" allLabel="All categories" value={category} options={categories}
          defaultOpen={fresh} onSelect={(c) => router.push(href("category", c))} />
      )}

      {mode && <button type="button" onClick={clear} className="text-left text-sm text-gold underline sm:ml-2">Clear</button>}
    </div>
  );
}

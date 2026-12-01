"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import logo from "@/assets/logo1.png";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

// Declared outside Navbar so it is not re-created on every render.
function SearchBox({ onSubmit, className }) {
  return (
    <form onSubmit={onSubmit} className={`items-center rounded-full bg-white/10 px-4 ${className}`}>
      <input name="q" placeholder="Search products" className="w-full bg-transparent py-2 text-sm placeholder:text-white/50 focus:outline-none" />
      <button aria-label="Search" className="text-gold"><Search size={18} /></button>
    </form>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const onSearch = (e) => {
    e.preventDefault();
    const term = new FormData(e.currentTarget).get("q")?.toString().trim();
    if (term) { router.push(`/products/search/${encodeURIComponent(term)}`); setOpen(false); }
  };

  const linkClass = (href) =>
    `border-b-2 py-1 transition-colors ${
      pathname === href ? "border-gold text-gold" : "border-transparent text-white hover:text-gold"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-black text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-3">
        <Link href="/" aria-label="Anochemical home">
          <Image src={logo} alt="" className="h-12 w-12 object-contain" priority />
        </Link>
        <nav className="ml-4 hidden items-center gap-7 text-sm font-medium md:flex">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>)}
        </nav>
        <SearchBox onSubmit={onSearch} className="ml-auto hidden w-full max-w-xs md:flex" />
        <button className="ml-auto md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="space-y-4 border-t border-white/10 px-5 pb-5 pt-4 md:hidden">
          <SearchBox onSubmit={onSearch} className="flex" />
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block ${linkClass(l.href)}`}>{l.label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { adminFetch, setToken } from "@/lib/adminApi";
import { ADMIN_NAV } from "@/lib/adminNav";

// Covers the public navbar/footer (fixed + high z-index) and guards every page inside it.
export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    adminFetch("/admin/verify")
      .then(() => { if (live) setChecked(true); })
      .catch(() => { setToken(null); if (live) router.replace("/admin/login"); });
    return () => { live = false; };
  }, [router]);

  async function logout() {
    try {
      await adminFetch("/auth/logout", { method: "POST" });
    } catch {
      // clear the local session either way
    }
    setToken(null);
    router.replace("/admin/login");
  }

  if (!checked) {
    return <div className="fixed inset-0 z-[60] grid place-items-center bg-paper text-black/60">Checking access...</div>;
  }

  const item = "block rounded-lg px-4 py-2.5 text-sm font-medium";
  return (
    <div className="fixed inset-0 z-[60] flex bg-paper text-black">
      <aside className={`absolute inset-y-0 left-0 z-10 w-64 shrink-0 bg-black p-4 text-white transition-transform md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <p className="px-4 py-3 font-display text-lg font-bold text-gold">Admin</p>
        <nav className="mt-2 space-y-1" aria-label="Admin">
          {ADMIN_NAV.map((n) =>
            n.ready ? (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`${item} ${pathname === n.href ? "bg-gold text-black" : "text-white/80 hover:bg-white/10"}`}>
                {n.label}
              </Link>
            ) : (
              <span key={n.href} aria-disabled="true" className={`${item} flex justify-between text-white/30`}>
                {n.label}<span className="text-xs">Soon</span>
              </span>
            )
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-black/10 bg-white px-5 py-3">
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu"><Menu /></button>
          <Link href="/" className="text-sm text-black/60 hover:text-black">View site</Link>
          <button onClick={logout} className="flex items-center gap-2 text-sm font-medium hover:text-gold-deep"><LogOut size={16} />Log out</button>
        </header>
        <main className="flex-1 overflow-auto p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

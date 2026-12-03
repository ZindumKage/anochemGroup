import Link from "next/link";
import { ADMIN_NAV } from "@/lib/adminNav";

export default function AdminDashboard() {
  const sections = ADMIN_NAV.filter((n) => n.ready && n.href !== "/admin");
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold">Dashboard</h1>
      <p className="mt-2 text-black/60">Manage everything that appears on the website.</p>
      {sections.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="lift rounded-2xl bg-white p-6 font-semibold ring-1 ring-black/5">{s.label}</Link>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-white p-6 text-black/60 ring-1 ring-black/5">Sections appear here as they are added.</p>
      )}
    </div>
  );
}

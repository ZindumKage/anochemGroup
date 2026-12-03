"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

const when = (d) => new Date(d).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });

export default function MessagesAdmin() {
  const [filter, setFilter] = useState("all"); // "all" | "unread"
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0); // bump to reload after a change
  const [res, setRes] = useState(null); // { key, data }
  const [openId, setOpenId] = useState(null);

  const key = `${filter}:${page}`;
  useEffect(() => {
    let live = true;
    adminFetch(`/admin/contacts?page=${page}&limit=10${filter === "unread" ? "&unread=true" : ""}`)
      .then((data) => { if (live) setRes({ key, data }); })
      .catch((e) => toast.error(e.message));
    return () => { live = false; };
  }, [key, page, filter, tick]);

  const loading = res?.key !== key;
  const data = res?.data;

  function changeFilter(f) { setFilter(f); setPage(1); setOpenId(null); }

  async function setRead(m, read) {
    try {
      await adminFetch(`/admin/contacts/${m._id}`, { method: "PATCH", json: { read } });
      setTick((t) => t + 1);
    } catch (e) {
      toast.error(e.message);
    }
  }

  function toggle(m) {
    const opening = openId !== m._id;
    setOpenId(opening ? m._id : null);
    if (opening && !m.read) setRead(m, true); // reading it marks it as read
  }

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.firstName} ${m.lastName}? This cannot be undone.`)) return;
    try {
      await adminFetch(`/admin/contacts/${m._id}`, { method: "DELETE" });
      toast.success("Message deleted");
      setOpenId(null);
      setTick((t) => t + 1);
    } catch (e) {
      toast.error(e.message);
    }
  }

  const tab = (on) => `rounded-full px-5 py-2 text-sm font-semibold ${on ? "bg-black text-white" : "bg-white ring-1 ring-black/15 hover:ring-gold"}`;
  const btn = "rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold disabled:opacity-40";
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold">Messages</h1>
      <div className="mt-5 flex items-center gap-3">
        <button className={tab(filter === "all")} onClick={() => changeFilter("all")}>All</button>
        <button className={tab(filter === "unread")} onClick={() => changeFilter("unread")}>
          Unread{typeof data?.unreadCount === "number" && data.unreadCount > 0 ? ` (${data.unreadCount})` : ""}
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {loading && <p className="rounded-2xl bg-white p-8 text-center text-black/50 ring-1 ring-black/5">Loading...</p>}
        {!loading && data.items.length === 0 && (
          <p className="rounded-2xl bg-white p-8 text-center text-black/50 ring-1 ring-black/5">{filter === "unread" ? "No unread messages." : "No messages yet."}</p>
        )}
        {!loading && data.items.map((m) => {
          const open = openId === m._id;
          const topic = m.product && m.product !== "N/A" ? m.product : m.productInterest;
          return (
            <article key={m._id} className="rounded-2xl bg-white ring-1 ring-black/5">
              <button onClick={() => toggle(m)} aria-expanded={open} className="flex w-full items-start gap-4 p-5 text-left">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${m.read ? "bg-transparent" : "bg-gold"}`} aria-label={m.read ? "Read" : "Unread"} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className={m.read ? "font-medium" : "font-bold"}>{m.firstName} {m.lastName}</span>
                    <span className="text-xs text-black/50">{when(m.createdAt)}</span>
                  </span>
                  <span className="mt-1 block text-sm text-black/60">{topic}</span>
                  {!open && <span className="mt-1 block truncate text-sm text-black/50">{m.message}</span>}
                </span>
              </button>

              {open && (
                <div className="border-t border-black/5 px-5 pb-5 pt-4">
                  <p className="whitespace-pre-line leading-relaxed">{m.message}</p>
                  <p className="mt-4 text-sm text-black/60">{m.email}{m.phoneNumber ? ` · ${m.phoneNumber}` : ""}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${topic}`)}`} className="flex items-center gap-2 rounded-full bg-black px-5 py-2 text-sm font-semibold text-white hover:bg-gold hover:text-black"><Mail size={16} />Reply by email</a>
                    {m.phoneNumber && <a href={`tel:${m.phoneNumber.replace(/\s/g, "")}`} className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold"><Phone size={16} />Call</a>}
                    <button onClick={() => setRead(m, !m.read)} className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:ring-gold"><MailOpen size={16} />Mark as {m.read ? "unread" : "read"}</button>
                    <button onClick={() => remove(m)} className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold ring-1 ring-black/15 hover:text-red-600 hover:ring-red-600"><Trash2 size={16} />Delete</button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button className={btn} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm text-black/60">Page {page} of {data.totalPages}</span>
          <button className={btn} disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

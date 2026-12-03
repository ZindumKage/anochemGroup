"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { adminFetch } from "@/lib/adminApi";
import { COMPANY } from "@/lib/company";

const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";
const label = "mb-1.5 block text-sm font-medium";
const SOCIALS = [["facebook", "Facebook"], ["twitter", "X (Twitter)"], ["youtube", "YouTube"], ["instagram", "Instagram"], ["pinterest", "Pinterest"]];

function Text({ name, title, defaultValue, type = "text", placeholder }) {
  return (
    <div>
      <label className={label} htmlFor={name}>{title}</label>
      <input id={name} name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className={field} />
    </div>
  );
}

function CompanyForm({ initial }) {
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const company = {
      name: f.name, about: f.about, address: f.address, phone: f.phone,
      whatsapp: f.whatsapp, email: f.email, hours: f.hours,
      socials: Object.fromEntries(SOCIALS.map(([k]) => [k, String(f[`social_${k}`] ?? "").trim()])),
    };
    setBusy(true);
    try {
      await adminFetch("/admin/settings", { method: "PUT", json: { company } });
      toast.success("Company info saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:p-8">
      <Text name="name" title="Company name" defaultValue={initial.name} />
      <div>
        <label className={label} htmlFor="about">About (shown in the footer and as the About page intro)</label>
        <textarea id="about" name="about" rows={4} defaultValue={initial.about} className={field} />
      </div>
      <Text name="address" title="Address" defaultValue={initial.address} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Text name="phone" title="Phone" defaultValue={initial.phone} />
        <Text name="whatsapp" title="WhatsApp number" defaultValue={initial.whatsapp ?? ""} placeholder="Leave blank to use the phone number" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Text name="email" title="Email" type="email" defaultValue={initial.email} />
        <Text name="hours" title="Opening hours" defaultValue={initial.hours} />
      </div>

      <fieldset className="space-y-4 border-t border-black/10 pt-5">
        <legend className="text-lg font-bold">Social links</legend>
        <p className="text-sm text-black/50">Paste the full link (starting with https://). An empty field hides that icon in the footer.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIALS.map(([k, title]) => (
            <Text key={k} name={`social_${k}`} title={title} type="url" defaultValue={initial.socials?.[k] ?? ""} placeholder="https://" />
          ))}
        </div>
      </fieldset>

      <button disabled={busy} className="rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
        {busy ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

export default function CompanyAdmin() {
  const [initial, setInitial] = useState(null);

  useEffect(() => {
    let live = true;
    adminFetch("/admin/settings")
      .then((d) => d?.company)
      .catch((e) => { toast.error(e.message); return null; })
      .then((c) => { if (live) setInitial({ ...COMPANY, ...c, socials: { ...COMPANY.socials, ...c?.socials } }); });
    return () => { live = false; };
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold">Company info</h1>
      {initial ? <CompanyForm initial={initial} /> : <p className="mt-6 text-black/50">Loading...</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { toast } from "react-toastify";

const SUBJECTS = ["Product inquiry", "Orders and distribution", "General question"];
const field = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 focus:border-gold focus:outline-none";

// product: name from a product page link (/contact?product=...), or "".
export default function ContactForm({ product }) {
  const [sending, setSending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, product: product || "N/A" }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || err.error || "Request failed");
      }
      toast.success("Message sent. Thank you, we will be in touch.");
      form.reset();
    } catch (err) {
      toast.error(err.message || "Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-paper p-6 sm:p-8">
      {product && <p className="rounded-xl bg-gold-soft px-4 py-3 text-sm">About: <strong>{product}</strong></p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="firstName" required placeholder="First name" autoComplete="given-name" className={field} />
        <input name="lastName" required placeholder="Last name" autoComplete="family-name" className={field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="email" type="email" required placeholder="Email" autoComplete="email" className={field} />
        <input name="phoneNumber" type="tel" placeholder="Phone (optional)" autoComplete="tel" className={field} />
      </div>
      <select name="productInterest" defaultValue={product ? SUBJECTS[0] : SUBJECTS[2]} className={field} aria-label="What is this about?">
        {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <textarea name="message" required rows={6} placeholder="How can we help?"
        defaultValue={product ? `I would like to know more about ${product}.` : ""} className={field} />
      <button disabled={sending} className="w-full rounded-full bg-black py-3.5 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
        {sending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}

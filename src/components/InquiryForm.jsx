"use client";
import { useState } from "react";
import { toast } from "react-toastify";

const field = "w-full rounded-lg border border-black/15 px-4 py-2.5 focus:border-gold focus:outline-none";

export default function InquiryForm({ product }) {
  const [sending, setSending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    try {
      const body = {
        ...Object.fromEntries(new FormData(form)),
        productInterest: product.category,
        product: product.productName,
        productSlug: product.slug,
      };
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Request failed");
      toast.success("Inquiry sent. We will reply by email.");
      form.reset();
    } catch (err) {
      toast.error(err.message || "Could not send your inquiry. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl bg-black p-6 text-black">
      <h2 className="font-display text-xl font-bold text-gold">Request a quote</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="firstName" required placeholder="First name" className={field} />
        <input name="lastName" required placeholder="Last name" className={field} />
      </div>
      <input name="email" type="email" required placeholder="Email" className={field} />
      <input name="phoneNumber" type="tel" placeholder="Phone (optional)" className={field} />
      <textarea name="message" required rows={4} placeholder="Quantity, delivery location, questions" className={field} />
      <button disabled={sending} className="w-full rounded-full bg-gold py-3 font-semibold transition hover:bg-white disabled:opacity-60">
        {sending ? "Sending..." : "Send inquiry"}
      </button>
    </form>
  );
}

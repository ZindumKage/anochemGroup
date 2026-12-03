"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, setToken } from "@/lib/adminApi";

const field = "w-full rounded-lg border border-black/15 px-4 py-3 focus:border-gold focus:outline-none";

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await adminFetch("/auth/login", { method: "POST", json: Object.fromEntries(new FormData(e.currentTarget)) });
      setToken(data.accessToken);
      router.replace("/admin");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-auto bg-black px-5">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8">
        <h1 className="text-2xl font-extrabold">Admin login</h1>
        <input name="email" type="email" required placeholder="Email" autoComplete="username" className={field} />
        <input name="password" type="password" required placeholder="Password" autoComplete="current-password" className={field} />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-black py-3 font-semibold text-white transition hover:bg-gold hover:text-black disabled:opacity-60">
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

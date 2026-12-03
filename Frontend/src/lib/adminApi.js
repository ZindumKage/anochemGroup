// Browser-side client for admin calls. Requests go to /api/* on the Next origin, which next.config.mjs proxies to the backend,
// so the refresh-token cookie stays same-origin.
const KEY = "adminToken";

export const getToken = () => (typeof window === "undefined" ? null : sessionStorage.getItem(KEY));
export const setToken = (t) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY));

// json: object sent as JSON. body: FormData for uploads (the browser sets the multipart header).
export async function adminFetch(path, { method = "GET", json, body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload = body;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(json);
  }
  const res = await fetch(`/api${path}`, { method, headers, body: payload, credentials: "include" });

  // The backend sends a fresh token here when it refreshed the session from the cookie.
  const fresh = res.headers.get("x-access-token");
  if (fresh) setToken(fresh);

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || data?.message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return data;
}

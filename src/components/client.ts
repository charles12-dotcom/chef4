"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error?.message ?? "Request failed"), { status: res.status });
  return data;
}

/** Browser -> Cloud Storage directly with a signed URL. Returns the object key. */
export async function upload(purpose: string, file: File) {
  const s = await send("/api/uploads", "POST", { purpose, contentType: file.type });
  const r = await fetch(s.url, { method: "PUT", headers: s.headers, body: file });
  if (!r.ok) throw new Error("Upload failed. Use a JPG, PNG or WebP under 5 MB");
  return s.key as string;
}

export function where(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) =>
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }), () => reject(new Error("Allow location access to continue")), { enableHighAccuracy: true, timeout: 10_000 })
      : reject(new Error("This browser cannot share location")),
  );
}

/** Wraps an async action with busy/error state and refreshes server data afterwards. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  async function run(fn: () => Promise<string | void>, options?: { refresh?: boolean }) {
    setBusy(true); setError(""); setDone("");
    try {
      const msg = await fn();
      if (msg) setDone(msg);
      if (options?.refresh !== false) router.refresh();
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 401) router.push("/auth/login");
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, done, run, router };
}

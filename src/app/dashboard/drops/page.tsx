"use client";

import { FormEvent, useEffect, useState } from "react";

export default function CreateDropPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [access, setAccess] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    async function checkChefAccess() {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      setAccess(response.ok && data.user?.role === "chef" ? "allowed" : "denied");
    }

    void checkChefAccess();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: formData.get("title")?.toString() ?? "",
      description: formData.get("description")?.toString() ?? "",
      price: Number(formData.get("price") ?? 0),
      capacity: Number(formData.get("capacity") ?? 0),
      deliveryWindow: formData.get("deliveryWindow")?.toString() ?? "",
      radiusKm: Number(formData.get("radiusKm") ?? 0),
      status: "open",
    };

    const response = await fetch("/api/drops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setMessage(data.message ?? (response.ok ? "Drop created successfully" : "Drop creation failed"));
    setLoading(false);
  }

  if (access === "checking") {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <p className="text-sm font-medium text-stone-600">Checking chef access…</p>
      </main>
    );
  }

  if (access === "denied") {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <div className="rounded-[28px] border border-stone-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Chef access required</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-stone-900">Sign in with a chef account to launch a drop.</h1>
          <a href="/auth" className="mt-7 inline-flex rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white">Go to sign in</a>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12 md:px-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">Create menu drop</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-stone-900">Launch a limited-run menu.</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-stone-200 bg-white p-6 shadow-sm md:p-8">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Drop title</label>
          <input name="title" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="Chef's tasting menu" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Description</label>
          <textarea name="description" rows={4} className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="A premium limited menu for a scheduled local delivery window." />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Price ($)</label>
            <input name="price" type="number" min="1" step="1" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="32" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Capacity</label>
            <input name="capacity" type="number" min="1" step="1" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="18" />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Delivery window</label>
            <input name="deliveryWindow" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="7:30 PM - 9:00 PM" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Radius (km)</label>
            <input name="radiusKm" type="number" min="1" max="50" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 focus:border-stone-500" placeholder="12" />
          </div>
        </div>

        {message && <p className="text-sm text-stone-700">{message}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-200 disabled:opacity-60">
            {loading ? "Creating..." : "Create drop"}
          </button>
          <a href="/dashboard" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-800">Back to dashboard</a>
        </div>
      </form>
    </main>
  );
}

"use client";

import { useState } from "react";
import { csrfHeaders } from "@/lib/csrf";

type ClaimDropButtonProps = {
  dropId: string;
  chefId: string;
  title: string;
  price: number;
  remaining: number;
};

export function ClaimDropButton({ dropId, chefId, title, price, remaining }: ClaimDropButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function reserveAndCheckout() {
    setLoading(true);
    setMessage(null);

    try {
      const claimResponse = await fetch("/api/drops/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({ dropId, quantity }),
      });
      const claim = await claimResponse.json();

      if (!claimResponse.ok) {
        setMessage(claim.message ?? "Unable to reserve this drop.");
        return;
      }

      const checkoutResponse = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({
          type: "drop",
          chefId,
          tier: `${quantity} × ${title}`,
          amount: price * quantity,
        }),
      });
      const checkout = await checkoutResponse.json();

      if (!checkoutResponse.ok || !checkout.checkoutUrl) {
        setMessage(checkout.message ?? "Your reservation was made, but checkout could not be opened.");
        return;
      }

      window.location.assign(checkout.checkoutUrl);
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (remaining === 0) {
    return <p className="mt-4 text-sm font-semibold text-rose-700">This drop is fully reserved.</p>;
  }

  return (
    <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <label className="text-sm font-medium text-stone-700" htmlFor={`quantity-${dropId}`}>Portions</label>
        <select
          id={`quantity-${dropId}`}
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-semibold text-stone-900"
        >
          {Array.from({ length: Math.min(10, remaining) }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={() => void reserveAndCheckout()}
        disabled={loading}
        className="mt-3 w-full rounded-full bg-linear-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Reserving…" : `Reserve for $${(price * quantity).toFixed(2)}`}
      </button>
      {message && <p className="mt-2 text-xs leading-5 text-stone-600">{message}</p>}
    </div>
  );
}
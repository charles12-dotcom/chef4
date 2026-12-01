"use client";

import { useState } from "react";
import { csrfHeaders } from "@/lib/csrf";

type SubscribeButtonProps = {
  chefId: string;
  chefName: string;
  tier: string;
  amount: number;
  compact?: boolean;
};

export function SubscribeButton({ chefId, chefName, tier, amount, compact = false }: SubscribeButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function subscribe() {
    setLoading(true);
    setMessage(null);

    try {
      const subscriptionResponse = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({ chefId, tier }),
      });
      const subscription = await subscriptionResponse.json();

      if (!subscriptionResponse.ok) {
        setMessage(subscription.message ?? "Unable to start this membership.");
        return;
      }

      const userResponse = await fetch("/api/auth/me", { cache: "no-store" });
      const userData = await userResponse.json();

      if (!userResponse.ok || !userData.user?.id) {
        setMessage("Please sign in before continuing to checkout.");
        return;
      }

      const checkoutResponse = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({
          type: "subscription",
          chefId,
          fanId: userData.user.id,
          tier,
          amount,
        }),
      });
      const checkout = await checkoutResponse.json();

      if (!checkoutResponse.ok || !checkout.checkoutUrl) {
        setMessage(checkout.message ?? "Unable to prepare checkout.");
        return;
      }

      window.location.assign(checkout.checkoutUrl);
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={compact ? "" : "mt-4"}>
      <button
        type="button"
        onClick={() => void subscribe()}
        disabled={loading}
        className="w-full rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Preparing…" : `Join ${chefName}`}
      </button>
      {message && <p className="mt-2 text-xs leading-5 text-stone-600">{message}</p>}
    </div>
  );
}
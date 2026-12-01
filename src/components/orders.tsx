"use client";
import { useEffect, useState, type FormEvent } from "react";
import { PortionDots } from "./PortionDots";
import { send, upload, useAction, where } from "./client";

const Msg = ({ error, done }: { error: string; done?: string }) => (
  <>
    {error && <p className="err" role="alert">{error}</p>}
    {done && <p className="ok">{done}</p>}
  </>
);

export function ActionButton({ url, label, body, ghost }: { url: string; label: string; body?: unknown; ghost?: boolean }) {
  const { busy, error, run } = useAction();
  return (
    <span>
      <button className={ghost ? "btn ghost" : "btn"} disabled={busy} onClick={() => run(() => send(url, "POST", body ?? {}))}>{label}</button>
      <Msg error={error} />
    </span>
  );
}

export function ClaimPanel({ dropId, remaining: r0, total, status: s0, priceLabel }: { dropId: string; remaining: number; total: number; status: string; priceLabel: string }) {
  const { busy, error, run } = useAction();
  const [live, setLive] = useState({ remaining: r0, status: s0 });
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      fetch(`/api/drops/${dropId}`).then((r) => (r.ok ? r.json() : null)).then((d) => d && setLive({ remaining: d.remaining, status: d.status })).catch(() => undefined);
    }, 3000);
    return () => clearInterval(t);
  }, [dropId]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const quantity = Number(formData.get("quantity") ?? 1);
    run(async () => {
      const result = await send(`/api/drops/${dropId}/claim`, "POST", { quantity });
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
      } else {
        alert("Drop claimed! Redirect URL not ready yet. Check your dashboard.");
        window.location.href = "/dashboard";
      }
    });
  };

  return (
    <div className="card">
      <PortionDots remaining={live.remaining} total={total} big />
      <p className="count">{live.remaining} <span className="mute" style={{ fontSize: "1rem" }}>of {total} portions left</span></p>
      {live.status !== "live" ? (
        <p className="mute">{live.status === "scheduled" ? "This drop has not started. Follow the chef to be told when it opens." : "This drop is closed."}</p>
      ) : live.remaining === 0 ? (
        <p className="err">Sold out.</p>
      ) : (
        <form className="stack" onSubmit={submit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-stone-700">How many portions?</label>
            <select name="quantity" defaultValue="1" className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-900 focus:border-stone-500">
              {Array.from({ length: Math.min(live.remaining, 5) }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1} portion{i > 0 ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <button className="btn" disabled={busy}>Reserve & Pay {priceLabel}</button>
        </form>
      )}
      <Msg error={error} />
    </div>
  );
}

export function SubscribeButton({ chefId, tierId, label }: { chefId: string; tierId: string; label: string }) {
  const { busy, error, run } = useAction();
  return (
    <div>
      <button className="btn" disabled={busy} onClick={() => run(async () => { const o = await send("/api/subscriptions", "POST", { chefId, tierId }); window.location.href = o.paymentUrl; })}>{label}</button>
      <Msg error={error} />
    </div>
  );
}

export function PackForm({ orderId }: { orderId: string }) {
  const { busy, error, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      const packingPhotoKey = await upload("packing", f.get("photo") as File);
      await send(`/api/orders/${orderId}/pack`, "POST", { packingPhotoKey, tagCode: String(f.get("tag")).trim() });
    });
  };
  return (
    <form className="stack" onSubmit={submit}>
      <label>Photo of the packed, sealed meal<input name="photo" type="file" accept="image/*" capture="environment" required /></label>
      <label>Code on the tamper seal<input name="tag" required minLength={4} maxLength={20} /></label>
      <button className="btn" disabled={busy}>Mark as packed</button>
      <Msg error={error} />
    </form>
  );
}

export function DeliverForm({ orderId }: { orderId: string }) {
  const { busy, error, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(async () => {
      const p = await where();
      const handoffPhotoKey = await upload("handoff", f.get("photo") as File);
      await send(`/api/orders/${orderId}/deliver`, "POST", { pin: String(f.get("pin")).trim(), handoffPhotoKey, ...p });
    });
  };
  return (
    <form className="stack" onSubmit={submit}>
      <label>PIN from the customer<input name="pin" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} /></label>
      <label>Handoff photo<input name="photo" type="file" accept="image/*" capture="environment" required /></label>
      <button className="btn" disabled={busy}>Confirm delivery</button>
      <Msg error={error} />
    </form>
  );
}

export function DisputeForm({ orderId }: { orderId: string }) {
  const { busy, error, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get("reason"));
    run(() => send(`/api/orders/${orderId}/dispute`, "POST", { reason }));
  };
  return (
    <form className="stack" onSubmit={submit}>
      <label>Something wrong? Tell us what happened<textarea name="reason" rows={2} required minLength={10} /></label>
      <button className="btn ghost" disabled={busy}>Report a problem</button>
      <Msg error={error} />
    </form>
  );
}

export function ResolveForm({ orderId }: { orderId: string }) {
  const { busy, error, run } = useAction();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fault = String(new FormData(e.currentTarget).get("fault"));
    run(() => send("/api/admin/resolve-dispute", "POST", { orderId, fault }));
  };
  return (
    <form className="row" onSubmit={submit}>
      <select name="fault" aria-label="Who was at fault">
        <option value="chef">Chef at fault: refund the customer</option>
        <option value="courier">Courier at fault: refund, chef still paid</option>
        <option value="customer">Customer at fault: no refund</option>
      </select>
      <button className="btn" disabled={busy}>Resolve</button>
      <Msg error={error} />
    </form>
  );
}

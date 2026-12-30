"use client";

import { FormEvent, useState } from "react";

type TrackingResult = {
  orderNumber: string;
  status: string;
  createdAt: string;
  courierName: string | null;
  trackingNumber: string | null;
  statusHistory: { to: string; note: string | null; createdAt: string }[];
};

export default function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setResult(null);
    try {
      const params = new URLSearchParams({ orderNumber, phone });
      const response = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not find your order.");
      setResult(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order tracking is unavailable.");
    } finally { setBusy(false); }
  }

  return <div className="track-order-wrap">
    <form className="track-order-form" onSubmit={submit}>
      <label>Order number<input required value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} placeholder="VL-..." /></label>
      <label>Mobile number used at checkout<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="03XXXXXXXXX" /></label>
      <button disabled={busy}>{busy ? "CHECKING…" : "TRACK ORDER"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
    {result && <section className="track-result"><p className="eyebrow">ORDER STATUS</p><h2>{result.orderNumber}</h2><strong className={`status-pill status-${result.status.toLowerCase()}`}>{result.status.replace(/_/g, " ")}</strong>{result.courierName && <p>Courier: {result.courierName}</p>}{result.trackingNumber && <p>Tracking reference: {result.trackingNumber}</p>}<div className="track-history">{result.statusHistory.map((item, index) => <div key={index}><span>{item.to.replace(/_/g, " ")}</span><small>{new Date(item.createdAt).toLocaleString("en-PK")}</small>{item.note && <p>{item.note}</p>}</div>)}</div></section>}
  </div>;
}

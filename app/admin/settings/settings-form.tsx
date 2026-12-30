"use client";

import { useEffect, useState } from "react";

export default function StoreSettingsForm() {
  const [shippingFee, setShippingFee] = useState("250");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("3500");
  const [ordersEnabled, setOrdersEnabled] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings").then(async (response) => {
      if (!response.ok) throw new Error("Could not load settings.");
      return response.json();
    }).then((data) => {
      setShippingFee(String(data.shippingFee));
      setFreeShippingThreshold(String(data.freeShippingThreshold));
      setOrdersEnabled(Boolean(data.ordersEnabled));
    }).catch(() => setMessage("Default delivery settings are shown. Save to store them."));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingFee: Number(shippingFee), freeShippingThreshold: Number(freeShippingThreshold), ordersEnabled }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save settings.");
      setMessage("Delivery settings saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save settings.");
    } finally { setBusy(false); }
  }

  return <form className="settings-form" onSubmit={save}>
    <label>Standard delivery fee (PKR)<input type="number" min="0" value={shippingFee} onChange={(event) => setShippingFee(event.target.value)} required /></label>
    <label>Free delivery threshold (PKR)<input type="number" min="0" value={freeShippingThreshold} onChange={(event) => setFreeShippingThreshold(event.target.value)} required /></label>
    <p>Orders at or above the threshold receive free delivery. Set the threshold to zero to make all orders delivery-free.</p>
    <label className="orders-toggle"><input type="checkbox" checked={ordersEnabled} onChange={(event) => setOrdersEnabled(event.target.checked)} /> Enable customer checkout and order placement</label>
    <p>Keep this disabled until database setup, verified inventory, contact details and store policies are ready.</p>
    <button disabled={busy}>{busy ? "SAVING…" : "SAVE SETTINGS"}</button>
    {message && <small role="status">{message}</small>}
  </form>;
}

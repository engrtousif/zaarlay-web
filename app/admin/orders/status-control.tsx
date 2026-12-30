"use client";

import { useState } from "react";

const nextStatuses: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURN_REQUESTED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

export default function OrderStatusControl({ id, status, courierName, trackingNumber }: { id: string; status: string; courierName: string | null; trackingNumber: string | null }) {
  const [current, setCurrent] = useState(status);
  const [next, setNext] = useState(nextStatuses[status]?.[0] ?? "");
  const [note, setNote] = useState("");
  const [courierValue, setCourierValue] = useState(courierName ?? "");
  const [trackingValue, setTrackingValue] = useState(trackingNumber ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function update() {
    if (!next) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next, note, ...(courierValue ? { courierName: courierValue } : {}), ...(trackingValue ? { trackingNumber: trackingValue } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Update failed.");
      setCurrent(result.order.status);
      setNext(nextStatuses[result.order.status]?.[0] ?? "");
      setNote("");
      setCourierValue(result.order.courierName ?? "");
      setTrackingValue(result.order.trackingNumber ?? "");
      setMessage("Saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  const options = nextStatuses[current] ?? [];
  return <div className="order-status-control">
    <span className={`status-pill status-${current.toLowerCase()}`}>{current.replace(/_/g, " ")}</span>
    {options.length > 0 && <>
      <select value={next} onChange={(event) => setNext(event.target.value)} aria-label="Next order status">
        {options.map((statusOption) => <option key={statusOption} value={statusOption}>{statusOption.replace(/_/g, " ")}</option>)}
      </select>
      <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional note" aria-label="Order update note" />
      {(next === "SHIPPED" || current === "SHIPPED") && <><input value={courierValue} onChange={(event) => setCourierValue(event.target.value)} placeholder="Courier" aria-label="Courier name" /><input value={trackingValue} onChange={(event) => setTrackingValue(event.target.value)} placeholder="Tracking number" aria-label="Tracking number" /></>}
      <button onClick={update} disabled={busy}>{busy ? "Saving…" : "Update"}</button>
    </>}
    {message && <small role="status">{message}</small>}
  </div>;
}

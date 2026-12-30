"use client";

import { useState } from "react";

export default function StockAdjuster({ id, stock }: { id: string; stock: number }) {
  const [quantity, setQuantity] = useState(String(stock));
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/variants/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockQuantity: Number(quantity), note }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update stock.");
      setMessage("Saved");
      setNote("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update stock.");
    } finally { setBusy(false); }
  }

  return <div className="stock-adjuster"><input type="number" min="0" value={quantity} onChange={(event) => setQuantity(event.target.value)} aria-label="Stock quantity" /><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Stock note (optional)" aria-label="Stock adjustment note" /><button onClick={save} disabled={busy || quantity === "" || Number(quantity) < 0}>{busy ? "Saving…" : "Save stock"}</button>{message && <small role="status">{message}</small>}</div>;
}

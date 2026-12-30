"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductEditForm({ id, initialName, initialPrice, initialCompareAtPrice, initialDescription }: {
  id: string; initialName: string; initialPrice: number; initialCompareAtPrice: number | null; initialDescription: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [price, setPrice] = useState(String(initialPrice));
  const [compareAtPrice, setCompareAtPrice] = useState(initialCompareAtPrice ? String(initialCompareAtPrice) : "");
  const [description, setDescription] = useState(initialDescription);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price: Number(price), compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null, description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Product could not be updated.");
      setMessage("Product details saved.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Product could not be updated.");
    } finally { setBusy(false); }
  }

  return <div className="product-edit-wrap"><button className="product-edit-button" onClick={() => setOpen(!open)}>{open ? "Close editor" : "Edit details"}</button>{open && <div className="product-edit-form"><label>Product name<input value={name} onChange={(e) => setName(e.target.value)} /></label><label>Sale price (PKR)<input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} /></label><label>Regular price (PKR)<input type="number" min="1" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} placeholder="Optional original price" /></label><label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} /></label><button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>}{message && <small role="status">{message}</small>}</div>;
}

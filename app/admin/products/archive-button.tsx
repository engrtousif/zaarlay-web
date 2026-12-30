"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProductArchiveButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    const confirmed = window.confirm("Permanently remove this product from the catalogue? Its order history will be preserved, but its product images, variants and stock records will be removed.");
    if (!confirmed) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Product could not be removed.");
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Product could not be removed.");
    } finally {
      setBusy(false);
    }
  }

  return <button type="button" className="product-remove-button" onClick={remove} disabled={busy}>{busy ? "Removing…" : "Remove product"}</button>;
}

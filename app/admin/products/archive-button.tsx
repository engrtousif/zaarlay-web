"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProductArchiveButton({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function toggle() {
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !active }),
      });
      if (!response.ok) throw new Error("Product status could not be changed.");
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Product status could not be changed.");
    } finally { setBusy(false); }
  }
  return <button className="product-archive-button" onClick={toggle} disabled={busy}>{busy ? "Saving…" : active ? "Archive" : "Restore"}</button>;
}

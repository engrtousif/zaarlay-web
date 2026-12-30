"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sign-in failed.");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-login-shell"><form className="admin-login-card" onSubmit={submit}>
    <a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a>
    <p className="eyebrow">STORE MANAGEMENT</p>
    <h1>Welcome back.</h1>
    <p className="admin-muted">Sign in to manage your ZAARLAY store.</p>
    <label htmlFor="admin-email">Email address</label>
    <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
    <label htmlFor="admin-password">Password</label>
    <input id="admin-password" type="password" autoComplete="current-password" required minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} />
    {error && <p className="admin-error" role="alert">{error}</p>}
    <button type="submit" disabled={busy}>{busy ? "SIGNING IN…" : "SIGN IN"}</button>
    <a className="admin-back-link" href="/">← Back to storefront</a>
  </form></main>;
}

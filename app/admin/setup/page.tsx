"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminSetupPage() {
  const router = useRouter();
  const [name, setName] = useState("ZAARLAY Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create admin account.");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f7f4f0" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 440, padding: 36, background: "#fff", border: "1px solid #e9e2da", borderRadius: 8, display: "grid", gap: 14, color: "#26211d" }}>
        <a href="/" style={{ textDecoration: "none", letterSpacing: ".22em", fontSize: 20, color: "#26211d" }}>ZAARLAY</a>
        <p style={{ margin: "10px 0 0", fontSize: 11, letterSpacing: ".18em" }}>INITIAL STORE SETUP</p>
        <h1 style={{ margin: 0, fontSize: 30, fontWeight: 500 }}>Create your admin account</h1>
        <p style={{ margin: 0, color: "#71685f", lineHeight: 1.6 }}>This page works only until the first admin account is created. Keep your password private.</p>
        <label htmlFor="setup-name">Admin name</label>
        <input id="setup-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} style={fieldStyle} />
        <label htmlFor="setup-email">Email address</label>
        <input id="setup-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required style={fieldStyle} />
        <label htmlFor="setup-password">Password (minimum 12 characters)</label>
        <input id="setup-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={12} maxLength={128} style={fieldStyle} />
        <label htmlFor="setup-confirm">Confirm password</label>
        <input id="setup-confirm" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={12} maxLength={128} style={fieldStyle} />
        {error && <p role="alert" style={{ color: "#a12c24", fontSize: 13 }}>{error}</p>}
        <button type="submit" disabled={busy} style={{ marginTop: 8, padding: 15, border: 0, background: "#29231e", color: "#fff", letterSpacing: ".12em", cursor: busy ? "wait" : "pointer" }}>{busy ? "CREATING ACCOUNT…" : "CREATE ADMIN ACCOUNT"}</button>
        <a href="/admin/login" style={{ textAlign: "center", color: "#71685f", fontSize: 13 }}>Already have an account? Sign in</a>
      </form>
    </main>
  );
}

const fieldStyle = { width: "100%", boxSizing: "border-box" as const, padding: "12px 13px", border: "1px solid #d9d0c7", borderRadius: 4, background: "#fff", color: "#26211d", fontSize: 15 };

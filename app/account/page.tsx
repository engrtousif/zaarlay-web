"use client";

import { FormEvent, useEffect, useState } from "react";

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [nextPath, setNextPath] = useState("/");
  const [sessionUser, setSessionUser] = useState<{ name: string; email: string | null } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) setNextPath(next);
    fetch("/api/account/session").then(async (response) => {
      if (response.ok) {
        const result = await response.json();
        if (next && next.startsWith("/") && !next.startsWith("//") && next !== "/") window.location.replace(next);
        else setSessionUser(result.user);
      }
    }).catch(() => undefined).finally(() => setCheckingSession(false));
  }, []);

  async function logout() {
    await fetch("/api/account/logout", { method: "POST" });
    setSessionUser(null);
    setMode("login");
    setPassword("");
    window.location.assign("/");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(mode === "register" ? "/api/account/register" : "/api/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "register" ? { name, email, phone, password } : { email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Please try again.");
      window.location.assign(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="customer-account-page">
    <header className="customer-account-header"><a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a><a href="/">← Continue shopping</a></header>
    <section className="customer-account-card">
      {checkingSession ? <p className="customer-account-intro">Checking your account…</p> : sessionUser ? <><p className="eyebrow">YOUR ZAARLAY ACCOUNT</p><h1>Hello, {sessionUser.name.split(" ")[0]}.</h1><p className="customer-account-intro">You are signed in as {sessionUser.email}. You can now add products to your bag and place orders.</p><button className="customer-account-submit" type="button" onClick={() => window.location.assign("/")}>CONTINUE SHOPPING</button><button className="customer-account-signout" type="button" onClick={() => void logout()}>SIGN OUT</button></> : <>
      <p className="eyebrow">WELCOME TO ZAARLAY</p>
      <h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1>
      <p className="customer-account-intro">{mode === "login" ? "Sign in for a more familiar shopping experience. You can also checkout as a guest anytime." : "Create an account for a quicker experience on future visits. Guest checkout is always available."}</p>
      <div className="customer-account-tabs"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>SIGN IN</button><button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>CREATE ACCOUNT</button></div>
      <form onSubmit={submit}>
        {mode === "register" && <label>Full name<input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        {mode === "register" && <label>Mobile number<input required type="tel" autoComplete="tel" placeholder="03XXXXXXXXX" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>}
        <label>Password<input required type="password" minLength={12} maxLength={200} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} /><small>Use at least 12 characters.</small></label>
        {error && <p className="customer-account-error" role="alert">{error}</p>}
        <button className="customer-account-submit" type="submit" disabled={busy}>{busy ? "PLEASE WAIT…" : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}</button>
      </form>
      <p className="customer-account-footnote">Your account details are kept private and used to manage your ZAARLAY orders.</p>
      </>}
    </section>
  </main>;
}

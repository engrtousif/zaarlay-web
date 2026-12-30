"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type CartLine = {
  product: { name: string; price: number; sku: string; category: string };
  size: string;
  color: string;
  quantity: number;
  variantSku: string;
};

const money = (value: number) => new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(value);

export default function CheckoutForm() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [shippingFee, setShippingFee] = useState(250);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(3500);
  const [ordersEnabled, setOrdersEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<{ orderNumber: string; total: number; paymentMethod: "COD" | "JAZZCASH" | "BANK_TRANSFER" } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "JAZZCASH" | "BANK_TRANSFER">("COD");
  const [saveInformation, setSaveInformation] = useState(false);
  const [textMarketingOptIn, setTextMarketingOptIn] = useState(false);
  const [form, setForm] = useState({
    customerName: "", customerPhone: "", customerEmail: "",
    shippingAddress: "", city: "", province: "Punjab", postalCode: "", customerNotes: "",
  });
  const subtotal = useMemo(() => cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0), [cart]);
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingFee;

  useEffect(() => {
    fetch("/api/storefront/settings").then((response) => response.json()).then((settings) => {
      if (Number.isSafeInteger(settings.shippingFee) && settings.shippingFee >= 0) setShippingFee(settings.shippingFee);
      if (Number.isSafeInteger(settings.freeShippingThreshold) && settings.freeShippingThreshold >= 0) setFreeShippingThreshold(settings.freeShippingThreshold);
      setOrdersEnabled(Boolean(settings.ordersEnabled));
    }).catch(() => setOrdersEnabled(false));
  }, []);

  useEffect(() => {
    try {
      const savedDetails = window.localStorage.getItem("zaarlay-checkout-details");
      if (savedDetails) {
        const details = JSON.parse(savedDetails);
        if (details && typeof details === "object") {
          setForm((current) => ({ ...current, ...details }));
          setSaveInformation(true);
        }
      }
      const saved = window.localStorage.getItem("zaarlay-cart");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed as CartLine[]);
      }
    } catch {
      window.localStorage.removeItem("zaarlay-cart");
    } finally { setReady(true); }
  }, []);

  function change(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          textMarketingOptIn,
          paymentMethod,
          items: cart.map((line) => ({ variantSku: line.variantSku, quantity: line.quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
      if (saveInformation) {
        const { customerName, customerPhone, customerEmail, shippingAddress, city, province, postalCode } = form;
        window.localStorage.setItem("zaarlay-checkout-details", JSON.stringify({ customerName, customerPhone, customerEmail, shippingAddress, city, province, postalCode }));
      } else {
        window.localStorage.removeItem("zaarlay-checkout-details");
      }
      setPlaced({ orderNumber: result.order.orderNumber, total: result.order.total, paymentMethod });
      setCart([]);
      window.localStorage.removeItem("zaarlay-cart");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your order could not be placed. Please try again.");
    } finally { setBusy(false); }
  }

  if (!ready) return <div className="checkout-empty">Preparing your bag…</div>;
  if (placed) return <section className="order-success"><span>✓</span><p className="eyebrow">ORDER RECEIVED</p><h1>Thank you.</h1><p>Your ZAARLAY order has been placed. {placed.paymentMethod === "COD" ? "Our team will contact you to confirm your Cash on Delivery order." : "Your order is reserved. Please contact ZAARLAY on WhatsApp for " + (placed.paymentMethod === "JAZZCASH" ? "JazzCash" : "bank transfer") + " payment instructions. Your order will be confirmed after payment verification."}</p><div><small>ORDER NUMBER</small><strong>{placed.orderNumber}</strong><small>ORDER TOTAL</small><strong>Rs. {money(placed.total)}</strong></div><a className="button-primary" href={"https://wa.me/923196642960?text=" + encodeURIComponent("Assalam-o-Alaikum, I placed ZAARLAY order " + placed.orderNumber + " using " + placed.paymentMethod.replace("_", " ") + ". Please guide me with the payment / order confirmation.")} target="_blank" rel="noopener noreferrer">CONTACT US ON WHATSAPP ↗</a><a className="text-link" href="/">BACK TO ZAARLAY</a></section>;
  if (cart.length === 0) return <section className="checkout-empty"><p className="eyebrow">YOUR BAG IS EMPTY</p><h1>Nothing here just yet.</h1><p>Explore the ZAARLAY collection and add your favourites.</p><a className="button-primary" href="/#shop">SHOP THE COLLECTION ↗</a></section>;

  return <div className="checkout-layout">
    <section className="checkout-form-wrap"><p className="eyebrow">A FEW DETAILS</p><h1>Checkout</h1><p className="checkout-muted">Complete your delivery details. No account is needed — just enter your delivery information.</p>
      <form onSubmit={submit} className="checkout-form">
        <div className="checkout-section-heading"><div><h2>Contact information</h2></div><a href="/account?next=%2Fcheckout">Sign in</a></div>
        <label>Full name<input required minLength={2} maxLength={100} autoComplete="name" value={form.customerName} onChange={(e) => change("customerName", e.target.value)} /></label>
        <label>Mobile number<input required type="tel" autoComplete="tel" placeholder="03XXXXXXXXX" value={form.customerPhone} onChange={(e) => change("customerPhone", e.target.value)} /></label>
        <label>Email address <span>(optional)</span><input type="email" autoComplete="email" value={form.customerEmail} onChange={(e) => change("customerEmail", e.target.value)} /></label>
        <div className="checkout-consent-options">
          <label><input type="checkbox" checked={saveInformation} onChange={(e) => setSaveInformation(e.target.checked)} /><span>Save this information for next time</span></label>
          <label><input type="checkbox" checked={textMarketingOptIn} onChange={(e) => setTextMarketingOptIn(e.target.checked)} /><span>Text me with news and offers</span></label>
        </div>
        <div className="checkout-section-heading"><div><h2>Delivery address</h2></div></div>
        <label>Complete address<textarea required minLength={8} maxLength={500} autoComplete="street-address" value={form.shippingAddress} onChange={(e) => change("shippingAddress", e.target.value)} /></label>
        <div className="checkout-two-col"><label>City<input required value={form.city} onChange={(e) => change("city", e.target.value)} /></label><label>Province<select value={form.province} onChange={(e) => change("province", e.target.value)}><option>Punjab</option><option>Sindh</option><option>Khyber Pakhtunkhwa</option><option>Balochistan</option><option>Islamabad Capital Territory</option><option>Gilgit-Baltistan</option><option>Azad Jammu and Kashmir</option></select></label></div>
        <label>Postal code <span>(optional)</span><input value={form.postalCode} onChange={(e) => change("postalCode", e.target.value)} /></label>
        <label>Order notes <span>(optional)</span><textarea maxLength={1000} value={form.customerNotes} onChange={(e) => change("customerNotes", e.target.value)} /></label>
        <div className="checkout-section-heading"><div><h2>Payment method</h2></div></div><fieldset className="checkout-payment-options"><legend>Choose how you would like to pay</legend>
          <label className={paymentMethod === "COD" ? "selected" : ""}><input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} /><span><strong>Cash on Delivery</strong><small>Pay cash when your parcel arrives.</small></span></label>
          <label className={paymentMethod === "JAZZCASH" ? "selected" : ""}><input type="radio" name="paymentMethod" value="JAZZCASH" checked={paymentMethod === "JAZZCASH"} onChange={() => setPaymentMethod("JAZZCASH")} /><span><strong>JazzCash</strong><small>Pay via JazzCash. We will share the verified payment number and exact amount on WhatsApp after you place the order.</small></span></label>
          <label className={paymentMethod === "BANK_TRANSFER" ? "selected" : ""}><input type="radio" name="paymentMethod" value="BANK_TRANSFER" checked={paymentMethod === "BANK_TRANSFER"} onChange={() => setPaymentMethod("BANK_TRANSFER")} /><span><strong>Bank Transfer</strong><small>Pay by direct bank transfer. We will share the bank account details and exact amount on WhatsApp after you place the order.</small></span></label>
        </fieldset>
        <div className="checkout-payment-guidance" role="status">
          {paymentMethod === "COD" ? <><strong>Pay when it arrives</strong><p>Have the order total ready and pay the delivery representative when your parcel reaches you.</p></> : paymentMethod === "JAZZCASH" ? <><strong>JazzCash payment instructions</strong><p>After placing your order, contact us on WhatsApp. We will provide the official JazzCash account details and confirm the amount. Please do not send money to an unverified number.</p></> : <><strong>Bank transfer instructions</strong><p>After placing your order, contact us on WhatsApp. We will provide the official bank name, account title, IBAN and exact amount. Your order is confirmed after payment verification.</p></>}
        </div>
        {!ordersEnabled && <p className="checkout-notice">Online ordering is not open yet. This is currently a ZAARLAY preview; please check back when the store launch is announced.</p>}
        {error && <p className="checkout-error" role="alert">{error}</p>}
        <button className="checkout-submit" type="submit" disabled={busy || !ordersEnabled}>{busy ? "PLACING YOUR ORDER…" : ordersEnabled ? "PLACE ORDER · RS. " + money(subtotal + shipping) : "ORDERS NOT OPEN YET"}</button>
        <p className="checkout-privacy">Your details are used only to process and deliver this order.</p>
      </form>
    </section>
    <aside className="checkout-summary"><p className="eyebrow">YOUR SELECTION</p><h2>Order summary</h2>{cart.map((line) => <div className="checkout-line" key={line.variantSku}><div><strong>{line.product.name}</strong><small>{line.size} · {line.color} · Qty {line.quantity}</small></div><b>Rs. {money(line.product.price * line.quantity)}</b></div>)}<div className="checkout-total"><span>Subtotal</span><strong>Rs. {money(subtotal)}</strong></div><div className="checkout-total"><span>Delivery</span><strong>{shipping === 0 ? "FREE" : "Rs. " + money(shipping)}</strong></div><div className="checkout-grand"><span>Total</span><strong>Rs. {money(subtotal + shipping)}</strong></div><small className="checkout-summary-note">Free delivery on orders above Rs. {money(freeShippingThreshold)}.</small></aside>
  </div>;
}

import TrackOrderForm from "./track-form";

export const metadata = { title: "Track Your Order | ZAARLAY" };

export default function TrackOrderPage() {
  return <main className="info-page">
    <header className="checkout-header"><a className="brand-mark" href="/"><span className="brand-v">V</span><span>ZAARLAY</span></a><a href="/">← Back to store</a></header>
    <section className="info-hero"><p className="eyebrow">WE'RE WITH YOU</p><h1>Track your order.</h1><p>Enter your order number and the mobile number you used at checkout to see the latest status.</p></section>
    <TrackOrderForm />
  </main>;
}

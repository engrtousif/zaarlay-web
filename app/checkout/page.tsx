import CheckoutForm from "./checkout-form";

export const metadata = { title: "Checkout | ZAARLAY Pakistan" };

export default function CheckoutPage() {
  return <main className="checkout-page">
    <header className="checkout-header"><a className="brand-mark" href="/"><span className="brand-v">V</span><span>ZAARLAY</span></a><a href="/">← Continue shopping</a></header>
    <CheckoutForm />
  </main>;
}

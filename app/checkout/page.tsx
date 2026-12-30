import CheckoutForm from "./checkout-form";

export const metadata = { title: "Checkout | VELORA Pakistan" };

export default function CheckoutPage() {
  return <main className="checkout-page">
    <header className="checkout-header"><a className="brand-mark" href="/"><span className="brand-v">V</span><span>VELORA</span></a><a href="/">← Continue shopping</a></header>
    <CheckoutForm />
  </main>;
}

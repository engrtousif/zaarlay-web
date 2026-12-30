import { redirect } from "next/navigation";
import CheckoutForm from "./checkout-form";

export const metadata = { title: "Checkout | ZAARLAY Pakistan" };

export default async function CheckoutPage() {
  return <main className="checkout-page">
    <header className="checkout-header"><a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a><a href="/">← Continue shopping</a></header>
    <CheckoutForm />
  </main>;
}

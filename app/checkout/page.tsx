import { redirect } from "next/navigation";
import CheckoutForm from "./checkout-form";
import { getCustomerSession } from "@/lib/auth";

export const metadata = { title: "Checkout | ZAARLAY Pakistan" };

export default async function CheckoutPage() {
  const customer = await getCustomerSession();
  if (!customer) redirect("/account?next=/checkout");
  return <main className="checkout-page">
    <header className="checkout-header"><a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a><a href="/">← Continue shopping</a></header>
    <CheckoutForm />
  </main>;
}

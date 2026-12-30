import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Privacy Policy | ZAARLAY" };

export default function PrivacyPage() {
  return <InfoPage eyebrow="YOUR PRIVACY" title="Your information deserves care." intro="ZAARLAY is being built with a privacy-conscious checkout and discreet fulfilment experience." draft sections={[
    { heading: "Information collected", body: ["When checkout is enabled, the store will collect the contact and delivery details needed to receive, process and fulfil an order. Optional email and order notes may also be provided by the customer."] },
    { heading: "Payments", body: ["The initial checkout is designed for Cash on Delivery. ZAARLAY does not ask customers to enter or store payment-card numbers in this store."] },
    { heading: "Use and protection", body: ["Order information is intended for order handling, customer support, delivery coordination and essential store records. Access to administrative information is restricted to authorized store accounts."] },
    { heading: "Owner review", body: ["The final policy must identify the business operator, contact channel, retention approach, hosting and any third-party services actually used. This draft must be completed before production launch."] },
  ]} />;
}

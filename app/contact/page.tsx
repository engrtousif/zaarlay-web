import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Contact ZAARLAY" };

export default function ContactPage() {
  return <InfoPage eyebrow="WE'RE HERE TO HELP" title="Let's talk." intro="Questions about fit, products or an order? Our customer-care details will be published here before the store opens for orders." draft sections={[
    { heading: "Customer care", body: ["Business email: to be added by the store owner.", "WhatsApp / phone: to be added by the store owner.", "Support hours: to be confirmed."] },
    { heading: "Order support", body: ["When order tracking is enabled, please keep your order number and the mobile number used at checkout ready when contacting the ZAARLAY team."] },
  ]} />;
}

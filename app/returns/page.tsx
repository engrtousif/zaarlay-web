import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Returns & Exchange | ZAARLAY" };

export default function ReturnsPage() {
  return <InfoPage eyebrow="RETURNS & EXCHANGE" title="Your comfort matters." intro="We want you to feel confident about every ZAARLAY purchase." draft sections={[
    { heading: "Policy status", body: ["The final return, exchange, refund and hygiene-seal rules must be reviewed and approved by the store owner before customer orders are enabled.", "Because the collection includes intimate apparel, eligibility can depend on product type, condition, hygiene seals and applicable consumer-protection requirements."] },
    { heading: "Need help?", body: ["Customer-care email and WhatsApp details will be published here before launch. Please do not treat this draft as a final returns policy."] },
  ]} />;
}

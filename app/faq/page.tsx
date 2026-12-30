import InfoPage from "@/app/components/info-page";

export const metadata = { title: "FAQs | ZAARLAY" };

export default function FaqPage() {
  return <InfoPage eyebrow="A FEW QUICK ANSWERS" title="Frequently asked questions." intro="Helpful information about shopping with ZAARLAY." sections={[
    { heading: "Which payment methods are available?", body: ["Cash on Delivery is the initial planned payment method. Bank transfer details and any other payment methods will only be published once configured and verified."] },
    { heading: "How much is delivery?", body: ["Delivery charges and any free-delivery threshold are configurable by the store owner and will be shown in checkout before an order is submitted."] },
    { heading: "Will my parcel be discreet?", body: ["Discreet packaging is part of the ZAARLAY service promise. Final packaging materials and fulfilment procedures will be confirmed before orders open."] },
    { heading: "How do I choose a size?", body: ["Please refer to the size guide. Exact garment measurements will be added after the supplier's size chart is verified."] },
    { heading: "How can I track my order?", body: ["Use the Track Order page with your order number and checkout mobile number once your order has been placed."] },
  ]} />;
}

import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Terms & Conditions | ZAARLAY" };

export default function TermsPage() {
  return <InfoPage eyebrow="STORE TERMS" title="Clear expectations, better shopping." intro="These terms are a working draft and are not the final terms of sale." draft sections={[
    { heading: "Product information", body: ["Product descriptions, images, fabrics, measurements, prices and availability should be checked against the actual item before it is offered for sale. Planning prices are not a substitute for final product approval."] },
    { heading: "Orders and payment", body: ["Orders will only be accepted when the store has been activated by its owner and the selected products have verified available stock. Cash on Delivery is the initial planned payment method."] },
    { heading: "Delivery, cancellation and returns", body: ["Final delivery, cancellation, return, exchange and refund terms must be completed and approved by the store owner before accepting customer orders."] },
    { heading: "Legal review", body: ["The business identity, contact details, governing law and any other required consumer disclosures must be added and reviewed before launch."] },
  ]} />;
}

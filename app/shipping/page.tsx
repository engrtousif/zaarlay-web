import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Shipping & Delivery | ZAARLAY" };

export default function ShippingPage() {
  return <InfoPage eyebrow="DELIVERY INFORMATION" title="Your order, thoughtfully delivered." intro="Delivery arrangements are being finalized for the ZAARLAY launch." draft sections={[
    { heading: "Delivery coverage", body: ["Nationwide delivery within Pakistan is the planned service area. Final serviceable cities and courier coverage will be confirmed before orders are enabled."] },
    { heading: "Delivery charges", body: ["The store owner can configure a standard delivery fee and free-delivery threshold. The applicable amount will be displayed during checkout before order placement."] },
    { heading: "Delivery timelines", body: ["Courier partner, dispatch cut-off and estimated delivery windows are not yet confirmed. No delivery-time promise is made until the fulfilment arrangement is finalized."] },
  ]} />;
}

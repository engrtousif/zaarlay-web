import InfoPage from "@/app/components/info-page";

export const metadata = { title: "About ZAARLAY" };

export default function AboutPage() {
  return <InfoPage eyebrow="A NOTE FROM ZAARLAY" title="Confidence begins with comfort." intro="Thoughtful essentials. Understated elegance. A little more confidence in every day." sections={[
    { heading: "Our point of view", body: ["ZAARLAY believes every woman deserves to feel comfortable, considered and confident in her own way. We bring together everyday essentials and refined details with comfort at the centre.", "Our collections are planned for women in Pakistan who appreciate a premium feel, practical comfort and a discreet shopping experience."] },
    { heading: "What matters to us", body: ["Comfort first, thoughtful quality, clear product information and respectful customer care guide the ZAARLAY experience.", "We are preparing our first collection. Product details, photographs and availability will be updated as each item is quality-checked."] },
  ]} />;
}

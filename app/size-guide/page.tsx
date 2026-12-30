import InfoPage from "@/app/components/info-page";

export const metadata = { title: "Size Guide | ZAARLAY" };

export default function SizeGuidePage() {
  return <InfoPage eyebrow="FIND YOUR FIT" title="A little help with sizing." intro="A comfortable fit starts with accurate measurements. Take measurements over a lightly lined bra and keep the tape level without pulling it tight." draft sections={[
    { heading: "For bras", body: ["Measure around your ribcage directly beneath the bust. Keep the tape comfortably snug and level.", "Measure around the fullest part of your bust without compressing. Use both measurements with the verified ZAARLAY size chart when it is published."] },
    { heading: "For briefs and shapewear", body: ["Measure around the fullest part of your hips while standing naturally. Compare your measurement with the garment's verified size chart."] },
    { heading: "A note on accuracy", body: ["The exact size chart in centimetres and inches will be added after the supplier's garment measurements and fit samples have been checked. Please do not rely on a generic size conversion for a final purchase decision."] },
  ]} />;
}

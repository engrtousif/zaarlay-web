type Section = { heading: string; body: string[] };

export default function InfoPage({ eyebrow, title, intro, sections, draft = false }: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
  draft?: boolean;
}) {
  return <main className="info-page">
    <header className="checkout-header"><a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a><a href="/">← Back to store</a></header>
    <section className="info-hero"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{intro}</p>{draft && <span className="info-draft">OWNER REVIEW REQUIRED BEFORE PRODUCTION LAUNCH</span>}</section>
    <div className="info-sections">{sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</section>)}</div>
    <footer className="info-footer"><a href="/">ZAARLAY</a><span>Feel Beautiful. Feel Confident.</span><a href="/contact">Contact us</a></footer>
  </main>;
}

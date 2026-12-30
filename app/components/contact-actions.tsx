"use client";

const phone = "923196642960";
const message = encodeURIComponent("Assalam-o-Alaikum! I need help with ZAARLAY products or my order.");

export default function ContactActions() {
  return <div className="floating-contact" aria-label="Contact ZAARLAY">
    <a className="floating-whatsapp" href={"https://wa.me/" + phone + "?text=" + message} target="_blank" rel="noopener noreferrer" aria-label="Chat with ZAARLAY on WhatsApp" title="WhatsApp"><span aria-hidden="true">◉</span></a>
    <a className="floating-call" href={"tel:+" + phone} aria-label="Call ZAARLAY" title="Call ZAARLAY"><span aria-hidden="true">☎</span></a>
  </div>;
}

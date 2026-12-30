"use client";

const phone = "923196642960";
const message = encodeURIComponent("Assalam-o-Alaikum! I need help with VELORA products or my order.");

export default function ContactActions() {
  return <div className="floating-contact" aria-label="Contact VELORA">
    <a className="floating-whatsapp" href={"https://wa.me/" + phone + "?text=" + message} target="_blank" rel="noopener noreferrer" aria-label="Chat with VELORA on WhatsApp"><span aria-hidden="true">◉</span><b>WhatsApp</b></a>
    <a className="floating-call" href={"tel:+" + phone} aria-label="Call VELORA"><span aria-hidden="true">☎</span><b>Call</b></a>
  </div>;
}
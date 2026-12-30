"use client";

const phone = "923196642960";
const message = encodeURIComponent("Assalam-o-Alaikum! I need help with ZAARLAY products or my order.");

export default function ContactActions() {
  return <div className="floating-contact" aria-label="Contact ZAARLAY">
    <a className="floating-whatsapp" href={"https://wa.me/" + phone + "?text=" + message} target="_blank" rel="noopener noreferrer" aria-label="Chat with ZAARLAY on WhatsApp" title="WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3.2A12.7 12.7 0 0 0 5.1 22.35L3.3 28.8l6.6-1.73A12.7 12.7 0 1 0 16.04 3.2Zm0 23.1c-2 0-3.96-.53-5.67-1.55l-.4-.24-3.92 1.03 1.05-3.82-.26-.4a10.38 10.38 0 1 1 9.2 4.98Zm5.7-7.77c-.31-.16-1.84-.91-2.12-1.02-.29-.1-.5-.16-.7.16-.21.31-.81 1.02-.99 1.23-.18.21-.36.23-.67.08-.31-.16-1.31-.48-2.5-1.52-.92-.82-1.54-1.84-1.72-2.15-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.15-.18.2-.31.31-.52.1-.21.05-.39-.03-.55-.08-.15-.7-1.69-.96-2.31-.25-.6-.51-.52-.7-.53h-.6c-.2 0-.54.08-.82.39-.29.31-1.08 1.05-1.08 2.57s1.1 2.98 1.25 3.19c.16.2 2.17 3.31 5.26 4.64.74.32 1.31.51 1.76.65.74.23 1.42.2 1.95.12.59-.09 1.84-.75 2.1-1.48.26-.72.26-1.34.18-1.48-.08-.13-.28-.2-.59-.36Z"/></svg>
    </a>
    <a className="floating-call" href={"tel:+" + phone} aria-label="Call ZAARLAY" title="Call ZAARLAY">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.35 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </a>
  </div>;
}

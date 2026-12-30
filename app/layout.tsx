import type { Metadata } from "next";
import "./globals.css";
import ContactActions from "./components/contact-actions";

export const metadata: Metadata = {
  title: { default: "ZAARLAY Pakistan | Feel Beautiful. Feel Confident.", template: "%s | ZAARLAY Pakistan" },
  description: "Discover elegant and comfortable women's lingerie, bras, panties, matching sets and nightwear at ZAARLAY Pakistan.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "ZAARLAY Pakistan | Feel Beautiful. Feel Confident.",
    description: "Everyday comfort, timeless elegance and confidence.",
    type: "website",
    locale: "en_PK",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<ContactActions /></body></html>;
}

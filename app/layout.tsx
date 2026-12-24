import type { Metadata, Viewport } from "next";
import { Cairo, Kufam } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
const kufam = Kufam({
  subsets: ["arabic", "latin"],
  weight: ["600", "800", "900"],
  variable: "--font-display",
  display: "swap",
});
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "جمر",
  servesCuisine: ["Burgers", "Pizza"],
  telephone: "+972597867603",
  priceRange: "₪₪",
  address: { "@type": "PostalAddress", addressLocality: "الرمال، مدينة غزة", addressCountry: "PS" },
  openingHours: "Mo-Su 12:00-24:00",
  hasMenu: "https://jamr-restaurant-scroll.vercel.app/#menu",
  url: "https://jamr-restaurant-scroll.vercel.app/",
};

export const viewport: Viewport = { themeColor: "#0b0b0b" };

export const metadata: Metadata = {
  metadataBase: new URL("https://jamr-restaurant-scroll.vercel.app"),
  icons: { icon: "/favicon.svg" },
  title: "جمر | برجر وبيتزا على الجمر",
  description: "جمر متخصص بالبرجر والبيتزا بس، على الجمر والحطب. جبنة بتمغط وطعم بيجنن، اطلب واتساب.",
  openGraph: {
    title: "جمر | برجر وبيتزا على الجمر",
    description: "برجر وبيتزا فقط، على الجمر. اطلب عبر واتساب.",
    siteName: "جمر",
    locale: "ar_PS",
    type: "website",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "برجر وبيتزا جمر" }],
  },
  twitter: { card: "summary_large_image", title: "جمر | برجر وبيتزا", images: ["/images/og.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${kufam.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}

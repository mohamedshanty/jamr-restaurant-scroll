import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
  display: "swap",
});

export const metadata: Metadata = {
  title: "جمر | برجر وبيتزا على الجمر",
  description: "مطعم متخصص بالبرجر والبيتزا فقط. طبقات تنزل، وبيتزا تطير، وجبنة تمغط مع كل سكرول.",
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
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body>{children}</body>
    </html>
  );
}

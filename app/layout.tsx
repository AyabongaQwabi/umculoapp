import Script from "next/script";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { rootMetadata } from "@/lib/seo/metadata";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = rootMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-ZA" className={poppins.variable}>
      <body className="antialiased">
        {children}
        <Analytics />
        <Script id="google-analytics" strategy="afterInteractive">{`
          (function () {
            if (location.hostname !== 'umculo.app') return;
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
            gtag('js', new Date());
            gtag('config', 'G-BC7YVC4X7L');

            const script = document.createElement('script');
            script.async = true;
            script.src = 'https://www.googletagmanager.com/gtag/js?id=G-BC7YVC4X7L';
            document.head.appendChild(script);
          })();
        `}</Script>
      </body>
    </html>
  );
}

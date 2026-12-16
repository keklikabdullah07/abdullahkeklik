import { SkipLink } from "@/components/SkipLink";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import { SITE_URL } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  src: [
    {
      path: "../../public/fonts/CormorantGaramond-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../public/fonts/CormorantGaramond-SemiBoldItalic.ttf",
      weight: "600",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "../../public/fonts/Inter-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Abdullah Keklik — Full-Stack Geliştirici",
    template: "%s · Abdullah Keklik",
  },
  description:
    "Web siteleri ve uygulamalar geliştiren full-stack geliştirici Abdullah Keklik'in projeleri ve iletişim bilgileri.",
  keywords: [
    "Abdullah Keklik",
    "Full-Stack Geliştirici",
    "Web Geliştirici",
    "TypeScript",
    "Next.js",
    "React",
  ],
  authors: [{ name: "Abdullah Keklik", url: SITE_URL }],
  creator: "Abdullah Keklik",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: SITE_URL,
    siteName: "Abdullah Keklik",
    title: "Abdullah Keklik — Full-Stack Geliştirici",
    description:
      "Web siteleri ve uygulamalar geliştiren full-stack geliştirici Abdullah Keklik'in projeleri ve iletişim bilgileri.",
    images: [
      {
        url: "/logo-monogram-ar.png",
        width: 1200,
        height: 630,
        alt: "Abdullah Keklik",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdullah Keklik — Full-Stack Geliştirici",
    description:
      "Web siteleri ve uygulamalar geliştiren full-stack geliştirici Abdullah Keklik'in projeleri ve iletişim bilgileri.",
    images: ["/logo-monogram-ar.png"],
    creator: "@keklikabdullah",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Abdullah Keklik",
      jobTitle: "Full-Stack Developer",
      url: SITE_URL,
      image: `${SITE_URL}/logo-monogram-ar.png`,
      sameAs: [
        "https://github.com/keklikabdullah07",
        "https://gitlab.com/keklikabdullah07",
        "https://www.linkedin.com/in/keklikabdullah/",
      ],
      description:
        "Web siteleri ve uygulamalar geliştiren full-stack geliştirici Abdullah Keklik'in projeleri ve iletişim bilgileri.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Şanlıurfa",
        addressCountry: "TR",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Abdullah Keklik",
      publisher: {
        "@id": `${SITE_URL}/#person`,
      },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#F4EFE6",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="antialiased font-sans">
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Static trusted JSON-LD structured data for SEO
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <SmoothScrollProvider>
            <SkipLink />
            {children}
          </SmoothScrollProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

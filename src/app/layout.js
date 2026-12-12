import { Inter, Source_Serif_4, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const DESCRIPTION =
  "Turn client messages into clear, evidence-backed project requirements and actionable briefs.";

export const metadata = {
  title: {
    default: "Brief Lensing — From Vague Requests to Clear Project Briefs",
    template: "%s · Brief Lensing",
  },
  description: DESCRIPTION,
  applicationName: "Brief Lensing",
  openGraph: {
    type: "website",
    siteName: "Brief Lensing",
    title: "Brief Lensing — From Vague Requests to Clear Project Briefs",
    description: DESCRIPTION,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F4EE" },
    { media: "(prefers-color-scheme: dark)", color: "#131614" },
  ],
};

// Hydration-safe pre-paint bootstrap using CSSStyleSheet / adoptedStyleSheets
// so no React-managed DOM attributes or nodes are mutated before hydration.
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sourceSerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Script src="/brief-lensing-theme-bootstrap.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}

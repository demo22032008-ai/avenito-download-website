import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./download/download.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Download Avenito for Android — Official APK Portal",
  description:
    "Download the latest verified Avenito Android APK. Includes student community groups, 15 offline PDF tools, local PDF library, academic planner, and ORA voice assistant.",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Download Avenito for Android",
    description:
      "Your Learning Space. Connected. Download the latest verified Avenito APK directly from the official release channel.",
    type: "website",
    images: [
      {
        url: "/images/avenito-logo.png",
        width: 512,
        height: 512,
        alt: "Avenito for Android",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Download Avenito for Android",
    description:
      "Your Learning Space. Connected. Official signed APK downloads and release history.",
    images: ["/images/avenito-logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="font-sans antialiased selection:bg-[#21F1A8]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}

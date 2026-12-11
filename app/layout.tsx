import type { Metadata } from "next";
import { Archivo, Caveat, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./cabinet.css";
import { SITE_URL } from "@/lib/site";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

// Handwriting, for the notebook page in the hero only.
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
});

// Code, the stack labels and the name's typed label on the hero folder.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-code",
});

const title = "Judah Oka | Software developer, systems and AI automations in Abuja";
const description =
  "Judah Oka is a software developer building systems and AI automations for businesses in Abuja. The software takes over work done by hand, such as chasing invoices and answering the same customer questions.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Judah Oka",
    title,
    description,
    locale: "en_NG",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${caveat.variable} ${jetbrains.variable}`} data-theme="light" style={{ colorScheme: "light" }}>
      <body>{children}</body>
    </html>
  );
}

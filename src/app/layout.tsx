import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://luminus.com.br"),
  title: {
    default: "luminus — Arquitetura de receita",
    template: "%s · luminus",
  },
  description:
    "A luminus constrói arquiteturas de receita para negócios de autoridade. A diferença é sistema.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "luminus",
    title: "luminus — Arquitetura de receita",
    description:
      "A luminus constrói arquiteturas de receita para negócios de autoridade. A diferença é sistema.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}

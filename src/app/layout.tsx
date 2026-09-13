import type { Metadata } from "next";
import "./globals.css";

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
      className="h-full antialiased"
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}

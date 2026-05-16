import type { Metadata } from "next";
import "./styles/global.css";

export const metadata: Metadata = {
  title: "Smart News",
  description: "Seu resumidor inteligente de notícias",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh text-[#1E4F8A]" style={{ overflow: "hidden" }}>
        {children}
      </body>
    </html>
  );
}

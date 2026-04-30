// app/layout.tsx

import "././global.css";

export const metadata = {
  title: "Smart News",
  icons: {
    icon: "favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

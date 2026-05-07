import Sidebar from "../app/components/organisms/SideBar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Sidebar />
      </body>
    </html>
  );
}

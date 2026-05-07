"use client";

import React from "react";
import Image from "next/image";
import Sidebar from "../app/components/organisms/SideBar";
import ChatInputText from "../app/components/atoms/ChatInputText";
import SmartNewsTextLogo from "../../public/SmartNewsTextLogoBlue.svg";

const SIDEBAR_WIDTH = 360;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hasChat, setHasChat] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  return (
    <html lang="pt-BR">
      <body className="min-h-dvh text-[#1E4F8A]" style={{ overflow: "hidden" }}>
        <Sidebar />

        <div className="min-h-dvh" style={{ marginLeft: SIDEBAR_WIDTH }}>
          <main className="relative min-h-dvh ">
            {/* Conteúdo da página */}
            <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-6">
              {children}
            </div>

            {/* Texto flutuante (só quando ainda não tem chat) */}
            {!hasChat && (
              <div
                className="pointer-events-none fixed inset-0 z-40"
                style={{ left: SIDEBAR_WIDTH }}
              >
                <div className="flex h-full w-full items-center justify-center px-6">
                  <div className="text-center">
                    {/* Logo acima do texto (grandona) */}
                    <div className="mb-8 flex justify-center">
                      <Image
                        src={SmartNewsTextLogo}
                        alt="Smart News"
                        priority
                        className="h-30 w-auto md:h-28 lg:h-32"
                      />
                    </div>

                    <div className="text-3xl font-semibold tracking-tight text-[#1E4F8A]">
                      Por onde começamos?
                    </div>
                    <div className="mt-2 text-sm text-[#1E4F8A]">
                      Escreva uma mensagem abaixo para iniciar um resumo de
                      notícias.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Input flutuante */}
            <div
              className="fixed bottom-6 z-50 w-[min(720px,calc(100vw-48px))]"
              style={{
                left: `calc(${SIDEBAR_WIDTH}px + 24px)`,
                right: "24px",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              <ChatInputText
                placeholder="Pergunte alguma coisa"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onSend={(text) => {
                  const trimmed = text.trim();
                  if (!trimmed) return;

                  setHasChat(true);
                  setDraft("");
                }}
              />
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

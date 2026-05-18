"use client";

import React from "react";
import Image from "next/image";
import Sidebar from "./components/organisms/SideBar";
import ChatInputText from "./components/atoms/ChatInputText";
import SmartNewsTextLogo from "../../public/SmartNewsTextLogoBlue.svg";
import { useAuthUser } from "./hooks/useAuthUser";
import { ChatThread } from "./components/atoms/ChatThred";
import { ActiveChatProvider, useActiveChat } from "./hooks/useActiveChat";

import {
  sendMessage,
  createAssistantPlaceholder,
  markAssistantError,
} from "../lib/firebase/chats";
import { triggerN8nSummarize } from "../lib/n8n";

const SIDEBAR_WIDTH = 350;

function ChatArea({
  uid,
  hasChat,
  setHasChat,
  draft,
  setDraft,
}: {
  uid: string;
  hasChat: boolean;
  setHasChat: (v: boolean) => void;
  draft: string;
  setDraft: (v: string) => void;
}) {
  const { activeChatId, activeChatTitle } = useActiveChat();

  // Evita flicker da tela vazia quando troca de chat.
  const [isSwitchingChat, setIsSwitchingChat] = React.useState(false);
  const switchTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setIsSwitchingChat(true);

    if (switchTimerRef.current) {
      window.clearTimeout(switchTimerRef.current);
    }

    switchTimerRef.current = window.setTimeout(() => {
      setIsSwitchingChat(false);
      switchTimerRef.current = null;
    }, 250);

    return () => {
      if (switchTimerRef.current) {
        window.clearTimeout(switchTimerRef.current);
        switchTimerRef.current = null;
      }
    };
  }, [activeChatId]);

  const headerTitle =
    activeChatTitle?.trim() ||
    (activeChatId ? `Chat ${activeChatId.slice(-6)}` : "Chat");

  const showEmptyOverlay = !activeChatId || (!hasChat && !isSwitchingChat);

  return (
    <>
      {/* Background suave (solto, sem cards) */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute -top-24 left-[420px] h-72 w-72 rounded-full bg-[#1E4F8A]/10 blur-3xl"
          style={{ left: SIDEBAR_WIDTH + 70 }}
        />
        <div className="absolute -bottom-28 right-10 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
      </div>

      {/* Header simples */}
      <div className="sticky top-0 z-20 border-b border-[#1E4F8A]/10 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[#1E4F8A]">
              {headerTitle}
            </div>
            <div className="mt-0.5 text-xs text-[#1E4F8A]/60">
              {activeChatId ? "Conversa ativa" : "Nenhum chat selecionado"}
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex"></div>
        </div>
      </div>

      {/* Área do conteúdo (sem wrapper-card) */}
      <div className="mx-auto h-[calc(100dvh-56px)] w-full max-w-5xl px-6 pt-4 pb-28">
        {activeChatId ? (
          <div className="h-full overflow-hidden">
            <ChatThread
              uid={uid}
              chatId={activeChatId}
              onHasChatChange={setHasChat}
            />
          </div>
        ) : (
          <div className="mt-10 text-sm text-[#1E4F8A]/70">
            Crie um chat na sidebar para começar.
          </div>
        )}
      </div>

      {/* Overlay (mantida, mas sem card/englobos extras) */}
      {showEmptyOverlay && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{ left: SIDEBAR_WIDTH }}
        >
          <div className="flex h-full w-full items-center justify-center px-6">
            <div className="text-center">
              <div className="mb-8 flex justify-center">
                <Image
                  src={SmartNewsTextLogo}
                  alt="Smart News"
                  priority
                  className="h-24 w-auto md:h-28 lg:h-32"
                />
              </div>

              <div className="text-3xl font-semibold tracking-tight text-[#1E4F8A] md:text-4xl">
                Por onde começamos?
              </div>

              <div className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#1E4F8A]/80">
                {activeChatId ? (
                  <>
                    Escreva uma mensagem abaixo para iniciar um resumo de
                    notícias.
                    <br />
                    Basta escrever o tema para começar!
                  </>
                ) : (
                  "Crie um chat na sidebar para começar."
                )}
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <div className="rounded-full border border-[#1E4F8A]/10 bg-white/60 px-3 py-1 text-xs text-[#1E4F8A]/70">
                  "Tecnologia”
                </div>
                <div className="rounded-full border border-[#1E4F8A]/10 bg-white/60 px-3 py-1 text-xs text-[#1E4F8A]/70">
                  “Brasil”
                </div>
                <div className="rounded-full border border-[#1E4F8A]/10 bg-white/60 px-3 py-1 text-xs text-[#1E4F8A]/70">
                  “Economia”
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className="fixed bottom-6 z-50 w-[min(760px,calc(100vw-48px))]"
        style={{
          left: `calc(${SIDEBAR_WIDTH}px + 24px)`,
          right: "24px",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <div className="rounded-2xl px-3 py-3">
          <ChatInputText
            placeholder={
              activeChatId
                ? "Pergunte alguma coisa"
                : "Crie um chat para conversar"
            }
            value={draft}
            disabled={!activeChatId}
            onChange={(e) => setDraft(e.target.value)}
            onSend={async (text) => {
              const trimmed = text.trim();
              if (!trimmed) return;
              if (!activeChatId) return;

              setDraft("");

              await sendMessage({
                uid,
                chatId: activeChatId,
                text: trimmed,
                role: "user",
              });

              const assistantMessageId = await createAssistantPlaceholder({
                uid,
                chatId: activeChatId,
              });

              try {
                await triggerN8nSummarize({
                  uid,
                  chatId: activeChatId,
                  assistantMessageId,
                  text: trimmed,
                });
              } catch (err: any) {
                await markAssistantError({
                  uid,
                  chatId: activeChatId,
                  assistantMessageId,
                  message:
                    "Falha ao chamar o n8n. Verifique se ele está rodando.",
                  details: String(err?.message ?? err),
                });
              }
            }}
          />
        </div>
      </div>
    </>
  );
}

export default function AppShell({ children }: { children?: React.ReactNode }) {
  const user = useAuthUser();
  const [draft, setDraft] = React.useState("");
  const [hasChat, setHasChat] = React.useState(false);

  return (
    <ActiveChatProvider
      storageKey={user ? `activeChat:${user.uid}` : "activeChat:guest"}
    >
      <Sidebar />

      <div
        className="h-dvh bg-gradient-to-b from-white via-white to-[#1E4F8A]/[0.03]"
        style={{ marginLeft: SIDEBAR_WIDTH }}
      >
        <main className="relative h-full">
          {children}
          {user ? (
            <ChatArea
              uid={user.uid}
              hasChat={hasChat}
              setHasChat={setHasChat}
              draft={draft}
              setDraft={setDraft}
            />
          ) : (
            <div className="mx-auto flex h-full w-full max-w-5xl flex-col px-6">
              <div className="mt-10 text-sm text-[#1E4F8A]/70">
                Faça login para conversar e salvar seu histórico.
              </div>
            </div>
          )}
        </main>
      </div>
    </ActiveChatProvider>
  );
}

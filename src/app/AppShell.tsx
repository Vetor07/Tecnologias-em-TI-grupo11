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

function ChatHeader({ title }: { title: string }) {
  return (
    <div className="sticky top-0 z-30 w-full border-b border-[#1E4F8A]/10 bg-white/40 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl px-4 py-3 md:px-8">
        <h1 className="text-lg font-semibold text-[#1E4F8A] truncate">
          {title || "Chat"}
        </h1>
      </div>
    </div>
  );
}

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
  const { activeChatId } = useActiveChat();
  const [chatTitle, setChatTitle] = React.useState("");

  React.useEffect(() => {
    if (!activeChatId) {
      setChatTitle("");
      return;
    }

    const fetchChatTitle = async () => {
      try {
        const chatDoc = await fetch(`/api/chats/${activeChatId}`);
        const data = await chatDoc.json();
        setChatTitle(data.title || `Chat ${activeChatId.slice(-6)}`);
      } catch (error) {
        setChatTitle(`Chat ${activeChatId.slice(-6)}`);
      }
    };

    fetchChatTitle();
  }, [uid, activeChatId]);

  React.useEffect(() => {
    setHasChat(false);
  }, [activeChatId, setHasChat]);

  return (
    <>
      <div className="flex h-full w-full flex-col">
        {/* Header fixo no topo */}
        {activeChatId && <ChatHeader title={chatTitle} />}

        <div className="flex-1 overflow-hidden pt-2">
          {activeChatId ? (
            <ChatThread
              uid={uid}
              chatId={activeChatId}
              onHasChatChange={setHasChat}
            />
          ) : (
            <div className="mx-auto max-w-3xl mt-10 rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-6 text-sm text-[#1E4F8A]/70">
              Crie um chat na sidebar para começar.
            </div>
          )}
        </div>
      </div>

      {(!activeChatId || !hasChat) && (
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
                  className="h-30 w-auto md:h-28 lg:h-32"
                />
              </div>
              <div className="text-3xl font-semibold tracking-tight text-[#1E4F8A]">
                Por onde começamos?
              </div>
              <div className="mt-2 text-sm text-[#1E4F8A]/80">
                {activeChatId
                  ? "Escreva uma mensagem abaixo para iniciar um resumo de notícias."
                  : "Crie um chat na sidebar para começar."}
              </div>
            </div>
          </div>
        </div>
      )}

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

      <div className="h-dvh" style={{ marginLeft: SIDEBAR_WIDTH }}>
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
              <div className="mt-10 rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-6 text-sm text-[#1E4F8A]/70">
                Faça login para conversar e salvar seu histórico.
              </div>
            </div>
          )}
        </main>
      </div>
    </ActiveChatProvider>
  );
}

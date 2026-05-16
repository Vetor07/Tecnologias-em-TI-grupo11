"use client";

import * as React from "react";
import Image from "next/image";
import {
  listenChatMessages,
  type ChatMessage,
} from "../../../lib/firebase/chats";

import NewsSummaryRenderer from "../organisms/NewsSummarizeRender";

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

function AssistantAvatar() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#1E4F8A] bg-white p-1">
      <Image
        src="/favicon.svg"
        alt="Smart News"
        width={20}
        height={20}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function looksLikeNewsSummary(text: string) {
  if (!text) return false;

  // Normaliza para evitar falha por variação de maiúsculas/acentos/emoji
  const t = text.replace(/\r/g, "");

  // Sinais fortes do seu template
  const hasSeparators = /━{5,}/.test(t); // "━━━━━━━━━"
  const hasManchetes = /manchetes/i.test(t);
  const hasResumoGeral = /resumo\s*geral/i.test(t);
  const hasDestaques = /destaques/i.test(t);
  const hasImagens = /imagens/i.test(t);
  const hasLinks = /links/i.test(t);

  // Outros sinais: bullets e URLs
  const hasBullets = /(^|\n)\s*[•\-]\s+/m.test(t);
  const hasUrls = /(https?:\/\/\S+)/i.test(t);

  // Regra: se tiver separador do template OU combinação de seções + urls/bullets
  if (hasSeparators) return true;

  const sectionScore =
    (hasManchetes ? 1 : 0) +
    (hasResumoGeral ? 1 : 0) +
    (hasDestaques ? 1 : 0) +
    (hasImagens ? 1 : 0) +
    (hasLinks ? 1 : 0);

  return sectionScore >= 2 && (hasUrls || hasBullets);
}

function BubbleContent({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";
  const isSummary = !isUser && looksLikeNewsSummary(msg.text);

  return (
    <div
      className={cn(
        "relative max-w-[86%] md:max-w-[70%] rounded-2xl text-[15px] leading-relaxed",
        "shadow-[0_10px_30px_rgba(0,0,0,0.08)]",
        isUser
          ? "bg-gradient-to-br from-[#1E4F8A] to-[#256cb5] text-white rounded-br-md px-4 py-3"
          : cn(
              "bg-white text-[#0B2F5B] border border-[#1E4F8A] rounded-bl-md",
              isSummary ? "px-3 py-3 md:px-4" : "px-4 py-3",
            ),
        isSummary && "max-w-[92%] md:max-w-[85%]",
      )}
    >
      {isSummary ? (
        <NewsSummaryRenderer text={msg.text} />
      ) : (
        <div className="whitespace-pre-wrap">{msg.text}</div>
      )}
    </div>
  );
}

function MessageRow({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";

  if (isUser) {
    return (
      <div className="flex w-full justify-end">
        <BubbleContent msg={msg} />
      </div>
    );
  }

  return (
    <div className="flex w-full items-start gap-3">
      <AssistantAvatar />
      <BubbleContent msg={msg} />
    </div>
  );
}

export function ChatThread({
  uid,
  chatId,
  onHasChatChange,
}: {
  uid: string;
  chatId: string;
  onHasChatChange?: (has: boolean) => void;
}) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const unsub = listenChatMessages({
      uid,
      chatId,
      onChange: setMessages,
    });
    return () => unsub();
  }, [uid, chatId]);

  React.useEffect(() => {
    onHasChatChange?.(messages.length > 0);
  }, [messages.length, onHasChatChange]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <section className="h-full w-full">
      <div className="flex h-full flex-col rounded-3xl bg-white/60 backdrop-blur-sm">
        <div className="flex-1 overflow-y-auto px-4 py-5 md:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-col gap-3">
              {messages.map((m) => (
                <MessageRow key={m.id} msg={m} />
              ))}
              <div ref={bottomRef} className="h-24" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

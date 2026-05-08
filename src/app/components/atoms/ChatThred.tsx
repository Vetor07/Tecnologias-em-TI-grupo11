"use client";

import * as React from "react";
import Image from "next/image";
import {
  listenChatMessages,
  type ChatMessage,
} from "../../../lib/firebase/chats";

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

// Avatar do assistente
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

// Bolha da mensagem
function BubbleContent({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";

  return (
    <div
      className={cn(
        "relative max-w-[86%] md:max-w-[70%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
        "shadow-[0_10px_30px_rgba(0,0,0,0.08)]",
        isUser
          ? "bg-gradient-to-br from-[#1E4F8A] to-[#256cb5] text-white rounded-br-md"
          : "bg-white text-[#0B2F5B] border border-[#1E4F8A] rounded-bl-md",
      )}
    >
      <div className="whitespace-pre-wrap">{msg.text}</div>
    </div>
  );
}

// Linha da conversa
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
        {/* Área rolável das mensagens com padding inferior para evitar sobreposição do input fixo */}
        <div className="flex-1 overflow-y-auto px-4 py-5 md:px-8">
          {/* Container centralizado com largura máxima e espaçamento lateral */}
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-col gap-3">
              {messages.map((m) => (
                <MessageRow key={m.id} msg={m} />
              ))}
              <div ref={bottomRef} className="h-24" />{" "}
              {/* Espaço extra para não ficar atrás do input */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

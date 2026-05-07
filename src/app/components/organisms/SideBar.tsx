"use client";

import React from "react";
import Image from "next/image";
import { ChevronDown, ArrowDownUp, Archive } from "lucide-react";
import SmartNewsJournalLogo from "../../../../public/SmartNewsJournalLogo.svg";
import { ChatSidebarItem } from "../molecules/ChatSidebarItem";
import { NewChatCard } from "../molecules/NewCards";
import { ConfirmDialog } from "../molecules/ConfirmDialog";

type RecentChat = {
  id: string;
  title: string;
  subtitle?: string;
};

const THEME = {
  primary: "#06407a",
  secondary: "#93c5fd",
  white: "#FFFFFF",

  bg: "#06407a",
  border: "rgba(255,255,255,0.14)",

  text: "rgba(255,255,255,0.94)",
  textMuted: "rgba(255,255,255,0.72)",
  textSoft: "rgba(255,255,255,0.56)",
};

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

// IMPORTANTÍSSIMO: id fixo evita hydration mismatch
const INITIAL_CHATS: RecentChat[] = [
  { id: "initial-chat", title: "Novo resumo de noticias", subtitle: "New" },
];

type ConfirmState = { type: "delete" | "archive"; chatId: string } | null;

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function CopilotLikeLeftSidebar({
  fixed = true,
  width = 360,
  className,
}: {
  fixed?: boolean;
  width?: number;
  className?: string;
}) {
  const [recentChats, setRecentChats] =
    React.useState<RecentChat[]>(INITIAL_CHATS);

  const [activeChatId, setActiveChatId] = React.useState<string>(
    () => INITIAL_CHATS[0]?.id ?? "",
  );

  const [confirm, setConfirm] = React.useState<ConfirmState>(null);

  React.useEffect(() => {
    if (!recentChats.length) {
      setActiveChatId("");
      return;
    }

    const stillExists = recentChats.some((c) => c.id === activeChatId);
    if (!stillExists) setActiveChatId(recentChats[0]!.id);
  }, [recentChats, activeChatId]);

  const createChat = React.useCallback((title = "Novo chat") => {
    const newChat: RecentChat = { id: uid(), title, subtitle: "New" };
    setRecentChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  }, []);

  const renameChat = React.useCallback((id: string, nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;

    setRecentChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c)),
    );
  }, []);

  const requestDelete = React.useCallback((id: string) => {
    setConfirm({ type: "delete", chatId: id });
  }, []);

  const requestArchive = React.useCallback((id: string) => {
    setConfirm({ type: "archive", chatId: id });
  }, []);

  const performDelete = React.useCallback((id: string) => {
    setRecentChats((prev) => {
      const next = prev.filter((c) => c.id !== id);

      setActiveChatId((prevActive) => {
        if (prevActive !== id) return prevActive;
        return next[0]?.id ?? "";
      });

      return next;
    });
  }, []);

  const performArchive = React.useCallback((id: string) => {
    setRecentChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, subtitle: "Archived" } : c)),
    );
  }, []);

  const performPin = React.useCallback((id: string) => {
    setRecentChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, subtitle: "Pinned" } : c)),
    );
  }, []);

  const confirmTitle = React.useMemo(() => {
    if (confirm?.type === "delete") return "Excluir conversa?";
    if (confirm?.type === "archive") return "Arquivar conversa?";
    return "Confirmar";
  }, [confirm?.type]);

  const confirmTone = confirm?.type === "delete" ? "danger" : "default";
  const confirmText = confirm?.type === "delete" ? "Excluir" : "Arquivar";

  const chatName = React.useMemo(() => {
    if (!confirm) return "este chat";
    return (
      recentChats.find((c) => c.id === confirm.chatId)?.title ?? "este chat"
    );
  }, [confirm, recentChats]);

  const confirmDescription = React.useMemo(() => {
    if (!confirm) return undefined;
    return `Você tem certeza que deseja ${
      confirm.type === "delete" ? "excluir" : "arquivar"
    } "${chatName}"?`;
  }, [confirm, chatName]);

  return (
    <>
      <aside
        className={cn(
          fixed ? "fixed left-0 top-0 z-50" : "relative",
          "h-dvh",
          className,
        )}
        style={{
          width,
          backgroundColor: THEME.bg,
          borderRight: `1px solid ${THEME.border}`,
        }}
        aria-label="Smart News sidebar"
      >
        {/* Background */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(700px 220px at 18% 6%, rgba(147,197,253,0.25), transparent 55%),
              radial-gradient(520px 220px at 85% 18%, rgba(255,255,255,0.12), transparent 55%),
              linear-gradient(to bottom, rgba(255,255,255,0.06), transparent 40%)
            `,
          }}
        />

        <div className="relative flex h-full flex-col">
          {/* Header */}
          <div className="px-5 pt-5">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "relative grid h-12 w-12 place-items-center overflow-hidden rounded-full",
                  "transition-[transform,box-shadow] duration-200 ease-out",
                  "hover:-translate-y-[2px] hover:shadow-[0_16px_36px_rgba(0,0,0,0.22)]",
                )}
                style={{
                  backgroundColor: THEME.white,
                  boxShadow:
                    "0 10px 24px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(0,0,0,0.06)",
                }}
                role="img"
                aria-label="Smart News logo"
              >
                <Image
                  src={SmartNewsJournalLogo}
                  alt="Smart News"
                  fill
                  priority
                  sizes="48px"
                  className="object-contain"
                />
              </div>

              <div className="min-w-0">
                <div
                  className="text-sm font-semibold leading-tight"
                  style={{
                    color: THEME.secondary,
                    textShadow: "0 1px 0 rgba(0,0,0,0.20)",
                  }}
                >
                  Smart News
                </div>

                <div className="text-xs" style={{ color: THEME.textMuted }}>
                  Chat
                </div>
              </div>
            </div>

            {/* Feed chip */}
            <div className="mt-4">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
                  "cursor-pointer",
                  "transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out",
                  "hover:-translate-y-[1px] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_12px_26px_rgba(0,0,0,0.18)]",
                )}
                style={{
                  color: THEME.secondary,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  border: `1px solid rgba(255,255,255,0.14)`,
                  boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
                }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: THEME.secondary }}
                />
                Personalize seu feed
                <ArrowDownUp className="h-4 w-4 ml-1" />
              </div>
            </div>

            {/* Archived chip */}
            <div className="mt-4">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
                  "cursor-pointer",
                  "transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out",
                  "hover:-translate-y-[1px] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_12px_26px_rgba(0,0,0,0.18)]",
                )}
                style={{
                  color: THEME.secondary,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  border: `1px solid rgba(255,255,255,0.14)`,
                  boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
                }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: THEME.secondary }}
                />
                Chats Arquivados
                <Archive className="h-4 w-4 ml-1" />
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="mt-5 px-3">
            <ul className="space-y-2">
              <li>
                <NewChatCard
                  title="Filtrar novas notícias"
                  theme={THEME}
                  onClick={() => createChat("Novo chat")}
                />
              </li>
            </ul>

            <div className="my-5 h-px bg-white/10" />

            <div className="flex items-center justify-between px-2">
              <div className="text-xs font-semibold tracking-wide text-white/60">
                Recentes
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {recentChats.map((chat) => (
                <ChatSidebarItem
                  key={chat.id}
                  title={chat.title}
                  subtitle={chat.subtitle ?? "New"}
                  active={chat.id === activeChatId}
                  onClick={() => setActiveChatId(chat.id)}
                  onRename={(next) => renameChat(chat.id, next)}
                  onDelete={() => requestDelete(chat.id)}
                  onArchive={() => requestArchive(chat.id)}
                  onPin={() => performPin(chat.id)}
                />
              ))}
            </div>
          </nav>

          <div className="flex-1" />

          {/* Footer */}
          <div
            className="p-4"
            style={{
              borderTop: `1px solid ${THEME.border}`,
            }}
          >
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left",
                "cursor-pointer",
                "transition-[transform,background-color,box-shadow] duration-200 ease-out",
                "hover:-translate-y-[1px] hover:bg-white/10 hover:shadow-[0_18px_40px_rgba(0,0,0,0.22)]",
              )}
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                boxShadow: "0 14px 30px rgba(0,0,0,0.16)",
              }}
            >
              <span
                className="grid h-10 w-10 place-items-center rounded-full"
                style={{
                  backgroundColor: THEME.white,
                  boxShadow:
                    "0 10px 24px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(0,0,0,0.06)",
                }}
                aria-hidden="true"
              >
                <span
                  className="text-xs font-bold"
                  style={{ color: THEME.primary }}
                >
                  BS
                </span>
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className="block truncate text-sm font-semibold"
                  style={{ color: THEME.text }}
                >
                  BuenoSamu
                </span>

                <span
                  className="block truncate text-xs"
                  style={{ color: THEME.textSoft }}
                >
                  Free
                </span>
              </span>

              <ChevronDown className="h-4 w-4 text-white/70" />
            </button>
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={!!confirm}
        title={confirmTitle}
        description={confirmDescription}
        tone={confirmTone}
        confirmText={confirmText}
        cancelText="Cancelar"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;

          if (confirm.type === "delete") performDelete(confirm.chatId);
          if (confirm.type === "archive") performArchive(confirm.chatId);

          setConfirm(null);
        }}
      />
    </>
  );
}

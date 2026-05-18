"use client";

import React from "react";
import Image from "next/image";
import { Archive, LogOut } from "lucide-react";
import SmartNewsJournalLogo from "../../../../public/SmartNewsJournalLogo.svg";
import { ChatSidebarItem } from "../molecules/ChatSidebarItem";
import { NewChatCard } from "../molecules/NewCards";
import { ConfirmDialog } from "../molecules/ConfirmDialog";
import { logout } from "@/src/lib/firebase/auth";
import { useAuthUser } from "../../hooks/useAuthUser";
import { useActiveChat } from "../../hooks/useActiveChat";
import { useRouter } from "next/navigation";
import {
  listenSidebarChats,
  createSidebarChat,
  renameSidebarChat,
  setArchived,
  deleteSidebarChat,
  setPinned,
  type SidebarChat,
} from "@/src/lib/firebase/sidebarChats";

import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/src/lib/firebase/clients";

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

type ConfirmState =
  | { type: "delete"; chatId: string }
  | { type: "archive"; chatId: string }
  | { type: "pin"; chatId: string }
  | { type: "logout" }
  | null;

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function subtitleFromChat(chat: SidebarChat) {
  if (chat.archived) return "Archived";
  if (chat.pinned) return "Pinned";
  return "New";
}

function initialsOf(first: string, last: string) {
  const a = (first.trim()[0] || "").toUpperCase();
  const b = (last.trim()[0] || "").toUpperCase();
  return a + b || "SN";
}

type UserProfileDoc = {
  profileCreated?: boolean;
  profile?: {
    firstName?: string;
    lastName?: string;
    interests?: string[];
  };
};

export default function CopilotLikeLeftSidebar({
  fixed = true,
  width = 360,
  className,
}: {
  fixed?: boolean;
  width?: number;
  className?: string;
}) {
  const router = useRouter();

  const user = useAuthUser();
  const { activeChatId, setActiveChatId, setActiveChatTitle } = useActiveChat();

  const [showArchived, setShowArchived] = React.useState(false);
  const [recentChats, setRecentChats] = React.useState<SidebarChat[]>([]);
  const [confirm, setConfirm] = React.useState<ConfirmState>(null);

  // Perfil do usuário vindo do Firestore
  const [profileFirstName, setProfileFirstName] = React.useState<string>("");
  const [profileLastName, setProfileLastName] = React.useState<string>("");

  React.useEffect(() => {
    // reset quando desloga
    if (!user) {
      setProfileFirstName("");
      setProfileLastName("");
      return;
    }

    // Escuta o doc do usuário: users/{uid}
    const ref = doc(db, "users", user.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setProfileFirstName("");
          setProfileLastName("");
          return;
        }

        const data = snap.data() as UserProfileDoc;
        const first = (data?.profile?.firstName ?? "").toString();
        const last = (data?.profile?.lastName ?? "").toString();

        setProfileFirstName(first);
        setProfileLastName(last);
      },
      (err) => {
        console.error("Erro ao ler perfil do usuário:", err);
        setProfileFirstName("");
        setProfileLastName("");
      },
    );

    return () => unsub();
  }, [user]);

  React.useEffect(() => {
    if (!user) {
      setRecentChats([]);
      setActiveChatId("");
      return;
    }

    const unsub = listenSidebarChats({
      uid: user.uid,
      includeArchived: showArchived,
      onChange: (chats) => setRecentChats(chats),
    });

    return () => unsub();
  }, [user, showArchived, setActiveChatId]);

  React.useEffect(() => {
    if (!user) return;

    if (!recentChats.length) {
      if (!showArchived) setActiveChatId("");
      return;
    }

    if (showArchived) return;

    const stillExists = recentChats.some((c) => c.id === activeChatId);
    if (!stillExists) setActiveChatId(recentChats[0]!.id);
  }, [user, recentChats, activeChatId, showArchived, setActiveChatId]);

  const createChat = React.useCallback(
    async (title = "Novo chat") => {
      if (!user) return;

      const newId = uid();
      await createSidebarChat({ uid: user.uid, chatId: newId, title });

      setShowArchived(false);
      setActiveChatId(newId);
    },
    [user, setActiveChatId],
  );

  const renameChat = React.useCallback(
    async (id: string, nextTitle: string) => {
      if (!user) return;

      const trimmed = nextTitle.trim();
      if (!trimmed) return;

      await renameSidebarChat({ uid: user.uid, chatId: id, title: trimmed });

      if (id === activeChatId) setActiveChatTitle(trimmed);
    },
    [user, activeChatId, setActiveChatTitle],
  );

  const requestDelete = React.useCallback((id: string) => {
    setConfirm({ type: "delete", chatId: id });
  }, []);

  const requestArchive = React.useCallback((id: string) => {
    setConfirm({ type: "archive", chatId: id });
  }, []);

  const requestPin = React.useCallback((id: string) => {
    setConfirm({ type: "pin", chatId: id });
  }, []);

  const performDelete = React.useCallback(
    async (id: string) => {
      if (!user) return;

      await deleteSidebarChat({ uid: user.uid, chatId: id });
      if (activeChatId === id) {
        const next = recentChats.filter((c) => c.id !== id);
        setActiveChatId(next[0]?.id ?? "");
      }
    },
    [user, activeChatId, recentChats, setActiveChatId],
  );

  const performArchive = React.useCallback(
    async (id: string) => {
      if (!user) return;

      await setArchived({ uid: user.uid, chatId: id, archived: true });

      if (!showArchived && activeChatId === id) {
        const next = recentChats.filter((c) => c.id !== id);
        setActiveChatId(next[0]?.id ?? "");
      }
    },
    [user, activeChatId, recentChats, showArchived, setActiveChatId],
  );

  const performUnarchive = React.useCallback(
    async (id: string) => {
      if (!user) return;

      await setArchived({ uid: user.uid, chatId: id, archived: false });

      setShowArchived(false);
      setActiveChatId(id);
    },
    [user, setActiveChatId],
  );

  const performTogglePin = React.useCallback(
    async (id: string) => {
      if (!user) return;

      const chat = recentChats.find((c) => c.id === id);
      if (!chat) return;

      await setPinned({ uid: user.uid, chatId: id, pinned: !chat.pinned });
    },
    [user, recentChats],
  );

  const performLogout = React.useCallback(async () => {
    setActiveChatId("");
    setShowArchived(false);
    setRecentChats([]);

    const res = await logout();

    if (res?.success) {
      router.push("/login");
      router.refresh();
    } else {
      console.error("Erro ao sair:", res?.message);
    }
  }, [router, setActiveChatId]);

  const isPinned = React.useMemo(() => {
    if (!confirm || confirm.type !== "pin") return false;
    const chat = recentChats.find((c) => c.id === confirm.chatId);
    return chat?.pinned ?? false;
  }, [confirm, recentChats]);

  const confirmTitle = React.useMemo(() => {
    if (confirm?.type === "delete") return "Excluir conversa?";
    if (confirm?.type === "archive") return "Arquivar conversa?";
    if (confirm?.type === "pin")
      return isPinned ? "Desfixar conversa?" : "Fixar conversa?";
    if (confirm?.type === "logout") return "Sair da conta?";
    return "Confirmar";
  }, [confirm?.type, isPinned]);

  const confirmTone =
    confirm?.type === "delete" ? "danger" : ("default" as const);

  const confirmText = React.useMemo(() => {
    if (confirm?.type === "delete") return "Excluir";
    if (confirm?.type === "archive") return "Arquivar";
    if (confirm?.type === "pin") return isPinned ? "Desfixar" : "Fixar";
    if (confirm?.type === "logout") return "Sair";
    return "Confirmar";
  }, [confirm?.type, isPinned]);

  const chatName = React.useMemo(() => {
    if (!confirm || confirm.type === "logout") return "este chat";
    return (
      recentChats.find((c) => c.id === confirm.chatId)?.title ?? "este chat"
    );
  }, [confirm, recentChats]);

  const confirmDescription = React.useMemo(() => {
    if (!confirm) return undefined;

    if (confirm.type === "delete")
      return `Você tem certeza que deseja excluir "${chatName}"?`;
    if (confirm.type === "archive")
      return `Você tem certeza que deseja arquivar "${chatName}"?`;
    if (confirm.type === "pin")
      return isPinned
        ? `Você tem certeza que deseja desfixar "${chatName}"?`
        : `Você tem certeza que deseja fixar "${chatName}"?`;
    if (confirm.type === "logout")
      return "Você tem certeza que deseja sair da sua conta?";

    return undefined;
  }, [confirm, chatName, isPinned]);

  const displayNameFromProfile = React.useMemo(() => {
    const full = `${profileFirstName} ${profileLastName}`.trim();
    if (full) return full;

    // fallback: nome do auth do Firebase (se existir)
    if (user?.displayName) return user.displayName;

    // fallback final
    return "Meu perfil";
  }, [profileFirstName, profileLastName, user?.displayName]);

  const initials = React.useMemo(() => {
    const fromProfile = initialsOf(profileFirstName, profileLastName);
    if (fromProfile !== "SN") return fromProfile;

    // fallback: tentar pegar iniciais do displayName do auth
    const dn = (user?.displayName ?? "").trim();
    if (dn) {
      const parts = dn.split(/\s+/).filter(Boolean);
      const a = (parts[0]?.[0] ?? "").toUpperCase();
      const b = (parts[1]?.[0] ?? "").toUpperCase();
      return a + b || "SN";
    }

    return "SN";
  }, [profileFirstName, profileLastName, user?.displayName]);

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
        {/* background */}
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

        {/* min-h-0 é essencial para o overflow interno funcionar em flex */}
        <div className="relative flex h-full min-h-0 flex-col">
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

            {/* Toggle arquivados */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowArchived((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium cursor-pointer",
                  "transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out",
                  "hover:-translate-y-[1px] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_12px_26px_rgba(0,0,0,0.18)]",
                )}
                style={{
                  color: THEME.secondary,
                  backgroundColor: showArchived
                    ? "rgba(255,255,255,0.14)"
                    : "rgba(255,255,255,0.08)",
                  border: `1px solid rgba(255,255,255,0.14)`,
                  boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
                }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: THEME.secondary }}
                />
                {showArchived ? "Voltando aos chats" : "Chats Arquivados"}
                <Archive className="ml-1 h-4 w-4" />
              </button>
            </div>
          </div>

          {/* CONTEÚDO ROLÁVEL: chats */}
          <div className="mt-5 flex-1 min-h-0 overflow-y-auto px-3 pb-3">
            <nav>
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
                  {showArchived ? "Arquivados" : "Recentes"}
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {!user && (
                  <div className="px-2 text-xs text-white/60">
                    Faça login para ver seus chats.
                  </div>
                )}

                {user && recentChats.length === 0 && (
                  <div className="px-2 text-xs text-white/60">
                    {showArchived
                      ? "Nenhum chat arquivado."
                      : "Nenhum chat ainda. Crie um novo no botão acima."}
                  </div>
                )}

                {recentChats.map((chat) => (
                  <ChatSidebarItem
                    key={chat.id}
                    title={chat.title}
                    subtitle={subtitleFromChat(chat)}
                    active={chat.id === activeChatId}
                    onClick={() => {
                      setActiveChatId(chat.id);
                      setActiveChatTitle(chat.title);
                    }}
                    onRename={(next) => renameChat(chat.id, next)}
                    onDelete={() => requestDelete(chat.id)}
                    onArchive={() => {
                      if (showArchived || chat.archived)
                        performUnarchive(chat.id);
                      else requestArchive(chat.id);
                    }}
                    onPin={() => requestPin(chat.id)}
                  />
                ))}
              </div>
            </nav>
          </div>

          {/* Footer (sempre no fundo) */}
          <div
            className="p-4 shrink-0"
            style={{
              borderTop: `1px solid ${THEME.border}`,
            }}
          >
            <button
              type="button"
              onClick={() => setConfirm({ type: "logout" })}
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
                  {initials}
                </span>
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className="block truncate text-sm font-semibold"
                  style={{ color: THEME.text }}
                >
                  {displayNameFromProfile}
                </span>

                <span className="mt-0.5 block text-xs text-white/60">
                  Sair da conta
                </span>
              </span>

              <LogOut className="h-4 w-4 text-white/70" />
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
        isPinned={isPinned}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          if (!confirm) return;

          try {
            if (confirm.type === "delete") await performDelete(confirm.chatId);
            if (confirm.type === "archive")
              await performArchive(confirm.chatId);
            if (confirm.type === "pin") await performTogglePin(confirm.chatId);
            if (confirm.type === "logout") await performLogout();
          } finally {
            setConfirm(null);
          }
        }}
      />
    </>
  );
}

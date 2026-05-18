"use client";

import React from "react";
import { tv } from "tailwind-variants";
import { SendHorizontal, Plus } from "lucide-react";
import {
  Music,
  Film,
  Tv,
  Landmark,
  Cpu,
  Trophy,
  TrendingUp,
  Gamepad2,
  Microscope,
  HeartPulse,
  Shirt,
  Palette,
  Sparkles,
  Plane,
  UtensilsCrossed,
  GraduationCap,
  BriefcaseBusiness,
  Leaf,
  Mic2,
  BookOpen,
  Tag,
  X,
} from "lucide-react";

import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/src/lib/firebase/clients";
import { useAuthUser } from "@/src/app/hooks/useAuthUser";

const chatInputStyle = tv({
  base: `
    inline-flex items-center gap-2
    w-full
    h-13
    px-3 py-7
    border-2 border-solid border-[#256cb5]
    rounded-3xl
    bg-white
    transition duration-200 ease
    focus-within:ring-2 focus-within:ring-[#256cb5]/20
  `,
  variants: {
    shade: {
      primary: "",
      error: `
        border-red-600
        text-red-600
        focus-within:ring-red-500/20
      `,
    },
    disabled: {
      true: `
        opacity-50 cursor-not-allowed
      `,
      false: ``,
    },
  },
  defaultVariants: {
    shade: "primary",
    disabled: false,
  },
});

const inputStyle = tv({
  base: `
    w-full
    px-3 py-2
    text-base font-medium
    text-[#1E4F8A]
    bg-transparent
    placeholder:text-[#256cb5]/60
    outline-none
  `,
  variants: {
    disabled: {
      true: `cursor-not-allowed`,
      false: `cursor-text`,
    },
  },
  defaultVariants: {
    disabled: false,
  },
});

const sendButtonStyle = tv({
  base: `
    inline-flex items-center justify-center
    h-10 w-10
    rounded-lg
    border border-[#256cb5]
    rounded-3xl
    text-[#256cb5]
    transition
    hover:bg-[#256cb5] hover:text-white
    active:scale-[0.98]
    disabled:opacity-50 disabled:cursor-not-allowed
    disabled:hover:bg-transparent disabled:hover:text-[#256cb5]
    cursor-pointer
  `,
});

const plusButtonStyle = tv({
  base: `
    inline-flex items-center justify-center
    h-10 w-10
    rounded-3xl
    text-[#256cb5]
    transition
    hover:bg-[#256cb5] hover:text-white
    active:scale-[0.98]
    cursor-pointer
    disabled:opacity-50 disabled:cursor-not-allowed
  `,
});

type Props = {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;

  disabled?: boolean;
  shade?: "primary" | "error";
  onSend?: (text: string) => void;
  disableSendWhenEmpty?: boolean;
};

type UserDocShape = {
  profile?: {
    interests?: string[];
  };
};

function iconForInterest(name: string) {
  const n = name.trim().toLowerCase();

  // mapeamento simples (ajuste como quiser)
  if (n.includes("músic") || n.includes("music")) return Music;
  if (n.includes("filme")) return Film;
  if (n.includes("séri") || n.includes("serie")) return Tv;
  if (n.includes("polít") || n.includes("polit")) return Landmark;
  if (n.includes("tecnolog") || n.includes("tech")) return Cpu;
  if (n.includes("esport")) return Trophy;
  if (n.includes("econom")) return TrendingUp;
  if (n.includes("game")) return Gamepad2;
  if (n.includes("ciênc") || n.includes("cienc")) return Microscope;
  if (n.includes("saúd") || n.includes("saude")) return HeartPulse;
  if (n.includes("moda")) return Shirt;
  if (n.includes("arte")) return Palette;
  if (n.includes("cultura")) return Sparkles;
  if (n.includes("viag") || n.includes("travel")) return Plane;
  if (n.includes("gastron") || n.includes("comida")) return UtensilsCrossed;
  if (n.includes("educa")) return GraduationCap;
  if (n.includes("negóci") || n.includes("negoci") || n.includes("business"))
    return BriefcaseBusiness;
  if (n.includes("meio") || n.includes("ambient")) return Leaf;
  if (n.includes("podcast")) return Mic2;
  if (n.includes("livro")) return BookOpen;

  return Tag; // fallback
}

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void,
  enabled: boolean,
) {
  React.useEffect(() => {
    if (!enabled) return;

    const onDown = (e: MouseEvent | TouchEvent) => {
      const el = ref.current;
      if (!el) return;
      if (el.contains(e.target as Node)) return;
      handler();
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [ref, handler, enabled]);
}

export default function ChatInputText({
  placeholder,
  value,
  disabled = false,
  shade = "primary",
  onChange,
  onSend,
  disableSendWhenEmpty = true,
}: Props) {
  const user = useAuthUser();

  const [internalValue, setInternalValue] = React.useState("");
  const currentValue = value ?? internalValue;

  const [open, setOpen] = React.useState(false);
  const [loadingInterests, setLoadingInterests] = React.useState(false);
  const [interests, setInterests] = React.useState<string[]>([]);
  const [interestsError, setInterestsError] = React.useState<string | null>(
    null,
  );

  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  useClickOutside(dialogRef, () => setOpen(false), open);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  React.useEffect(() => {
    // só escuta quando o popup está aberto e tem usuário
    if (!open) return;

    if (!user?.uid) {
      setInterests([]);
      setInterestsError("Faça login para ver suas preferências.");
      return;
    }

    setLoadingInterests(true);
    setInterestsError(null);

    const ref = doc(db, "users", user.uid);

    const unsub = onSnapshot(
      ref,
      (snap) => {
        const data = snap.exists() ? (snap.data() as UserDocShape) : null;
        const list = (data?.profile?.interests ?? []).filter(Boolean);

        setInterests(list);
        setLoadingInterests(false);
      },
      (err) => {
        console.error("Erro ao carregar interesses:", err);
        setInterests([]);
        setLoadingInterests(false);
        setInterestsError("Não foi possível carregar suas preferências.");
      },
    );

    return () => unsub();
  }, [open, user?.uid]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    if (value === undefined) setInternalValue(e.target.value);
  };

  const setInputValue = (next: string) => {
    if (value === undefined) {
      setInternalValue(next);
      return;
    }

    // modo controlado: dispara onChange simulando um input event
    // (mantém compatível com seu componente)
    onChange?.({
      ...({} as any),
      target: { value: next },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const handleSend = () => {
    if (!onSend) return;
    onSend(currentValue);
    if (value === undefined) setInternalValue("");
  };

  const sendDisabled =
    disabled ||
    !onSend ||
    (disableSendWhenEmpty && currentValue.trim().length === 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();

    if (sendDisabled) return;
    handleSend();
  };

  const handlePickInterest = (interest: string) => {
    setInputValue(interest);
    setOpen(false);
  };

  return (
    <div className="relative w-full">
      <div className={chatInputStyle({ shade, disabled })}>
        <button
          type="button"
          className={plusButtonStyle()}
          aria-label="Escolher tema da notícia"
          title="Tema"
          onClick={() => setOpen((v) => !v)}
          disabled={disabled}
        >
          <Plus size={18} />
        </button>

        <input
          className={inputStyle({ disabled })}
          placeholder={placeholder}
          value={currentValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          type="text"
        />

        <button
          type="button"
          className={sendButtonStyle()}
          onClick={handleSend}
          disabled={sendDisabled}
          aria-label="Enviar mensagem"
          title="Enviar"
        >
          <SendHorizontal size={18} />
        </button>
      </div>

      {/* Popup */}
      {open && (
        <div
          className="absolute left-0 right-0 bottom-[calc(100%+10px)] z-50"
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={dialogRef}
            className="rounded-2xl border border-[#256cb5]/20 bg-white shadow-[0_18px_60px_rgba(0,0,0,0.18)] overflow-hidden"
          >
            <div className="flex items-start justify-between gap-4 px-4 py-3 border-b border-[#256cb5]/10">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1E4F8A]">
                  Suas preferências
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  Se não achar o que quer nas preferências, escreva diretamente
                  no campo de mensagem.
                </p>
              </div>

              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                onClick={() => setOpen(false)}
                aria-label="Fechar"
                title="Fechar"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3">
              {loadingInterests && (
                <div className="px-2 py-2 text-xs text-slate-600">
                  Carregando...
                </div>
              )}

              {!loadingInterests && interestsError && (
                <div className="px-2 py-2 text-xs text-red-600">
                  {interestsError}
                </div>
              )}

              {!loadingInterests &&
                !interestsError &&
                interests.length === 0 && (
                  <div className="px-2 py-2 text-xs text-slate-600">
                    Nenhuma preferência encontrada. Você pode digitar no campo
                    acima.
                  </div>
                )}

              {!loadingInterests && !interestsError && interests.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {interests.map((interest) => {
                    const Icon = iconForInterest(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => handlePickInterest(interest)}
                        className="
                          group flex items-center gap-2
                          rounded-xl border border-slate-200
                          bg-white px-3 py-2 text-left
                          hover:border-[#256cb5]/40 hover:bg-[#256cb5]/5
                          transition
                        "
                        title={`Selecionar: ${interest}`}
                      >
                        <span
                          className="
                            inline-flex h-8 w-8 items-center justify-center
                            rounded-lg border border-slate-200
                            text-[#256cb5]
                            group-hover:border-[#256cb5]/30
                          "
                          aria-hidden="true"
                        >
                          <Icon size={16} />
                        </span>

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[#1E4F8A]">
                            {interest}
                          </span>
                          <span className="block text-[11px] text-slate-500">
                            clique para usar
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

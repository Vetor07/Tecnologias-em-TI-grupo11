"use client";

import React from "react";
import { Ellipsis, Pencil, Pin, Archive, Trash2 } from "lucide-react";

type ChatSidebarItemProps = {
  title: string;
  subtitle?: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;

  onRename?: (nextTitle: string) => void;
  onPin?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
};

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

function useDismiss(
  ref: React.RefObject<HTMLElement | null>,
  onDismiss: () => void,
  when: boolean,
) {
  const onDismissRef = React.useRef(onDismiss);
  React.useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  React.useEffect(() => {
    if (!when) return;

    function onPointerDown(e: PointerEvent) {
      const el = ref.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) {
        onDismissRef.current();
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onDismissRef.current();
    }

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, when]);
}

export function ChatSidebarItem({
  title,
  subtitle = "New",
  active = false,
  onClick,
  className = "",
  onRename,
  onPin,
  onArchive,
  onDelete,
}: ChatSidebarItemProps) {
  const [open, setOpen] = React.useState(false);
  const [renaming, setRenaming] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState(title);

  React.useEffect(() => {
    if (!renaming) setDraftTitle(title);
  }, [title, renaming]);

  const rootRef = React.useRef<HTMLDivElement | null>(null);

  useDismiss(
    rootRef,
    () => {
      setOpen(false);
      setRenaming(false);
      setDraftTitle(title);
    },
    open || renaming,
  );

  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (renaming) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [renaming]);

  const menuId = React.useId();

  function commitRename() {
    const next = draftTitle.trim();
    if (!next) {
      setDraftTitle(title);
      setRenaming(false);
      return;
    }
    if (next !== title) onRename?.(next);
    setRenaming(false);
    setOpen(false);
  }

  function cancelRename() {
    setDraftTitle(title);
    setRenaming(false);
  }

  return (
    <div ref={rootRef} className="relative">
      {/* container clicável (evita <button> dentro de <button>) */}
      <div
        role="button"
        tabIndex={0}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          if (renaming) return;
          setOpen(false);
          setRenaming(false);
          onClick?.();
        }}
        onKeyDown={(e) => {
          if (renaming) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(false);
            setRenaming(false);
            onClick?.();
          }
        }}
        className={cn(
          "group w-full rounded-xl border px-4 py-3 text-left select-none cursor-pointer",
          "transition-[transform,background-color,box-shadow,border-color] duration-200 ease-out",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60",
          !active &&
            "hover:-translate-y-[1px] hover:border-white/15 hover:bg-white/10 hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)]",
          active
            ? cn(
                "border-white/15 text-white",
                "bg-gradient-to-b from-sky-700/55 to-sky-800/40",
                "shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
                "shadow-[0_8px_20px_rgba(0,0,0,0.25)]",
              )
            : "border-white/10 bg-white/5 text-white/80",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "mt-0.5 h-8 w-1 rounded-full transition-colors duration-200",
              active
                ? "bg-sky-200/70"
                : "bg-white/20 group-hover:bg-sky-200/50",
            )}
          />

          <div className="min-w-0 flex-1">
            {!renaming ? (
              <div className="truncate text-sm font-semibold leading-5">
                {title}
              </div>
            ) : (
              <div className="pr-2">
                <input
                  ref={inputRef}
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename();
                    if (e.key === "Escape") cancelRename();
                  }}
                  className={cn(
                    "w-full rounded-lg px-2 py-1 text-sm font-semibold outline-none",
                    "border border-white/15 bg-white/10 text-white",
                    "focus:ring-2 focus:ring-sky-300/50",
                    "cursor-text",
                  )}
                  aria-label="Renomear chat"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="mt-1 text-[11px] text-white/55">
                  Enter para salvar • Esc para cancelar
                </div>
              </div>
            )}

            {subtitle ? (
              <div className="truncate text-xs font-medium text-sky-100/70">
                {subtitle}
              </div>
            ) : null}
          </div>

          <span className="relative -mr-1">
            <button
              type="button"
              aria-label="Open chat menu"
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={menuId}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-md transition",
                "cursor-pointer",
                "text-white/70 hover:text-white",
                open ? "bg-white/10" : "bg-transparent",
                "group-hover:bg-white/5",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60",
              )}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (renaming) return;
                setOpen((v) => !v);
              }}
            >
              <Ellipsis className="h-5 w-5" />
            </button>
          </span>
        </div>
      </div>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={`Menu do chat: ${title}`}
          className={cn(
            "absolute right-2 top-[54px] z-50 w-64 overflow-hidden rounded-xl",
            "border border-white/10",
          )}
          style={{
            backgroundColor: "#13508d",
            boxShadow:
              "0 18px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)",
            backdropFilter: "blur(10px)",
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div className="py-2">
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/90 transition hover:bg-white/10 cursor-pointer"
              onClick={() => {
                setRenaming(true);
                setOpen(false);
              }}
            >
              <Pencil className="h-5 w-5 text-white/85" />
              Renomear
            </button>

            <div className="my-2 h-px bg-white/10" />

            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/90 transition hover:bg-white/10 cursor-pointer"
              onClick={() => {
                setOpen(false);
                onPin?.();
              }}
            >
              <Pin className="h-5 w-5 text-white/85" />
              Fixar chat
            </button>

            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/90 transition hover:bg-white/10 cursor-pointer"
              onClick={() => {
                setOpen(false);
                onArchive?.();
              }}
            >
              <Archive className="h-5 w-5 text-white/85" />
              Arquivar
            </button>

            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10 cursor-pointer"
              onClick={() => {
                setOpen(false);
                onDelete?.();
              }}
            >
              <Trash2 className="h-5 w-5 text-red-400" />
              Excluir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

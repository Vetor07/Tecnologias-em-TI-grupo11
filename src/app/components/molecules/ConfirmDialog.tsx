"use client";

import React from "react";
import { createPortal } from "react-dom";

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  tone?: "danger" | "default";
  isPinned?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// evita Enter/Escape disparar confirm/cancel quando foco está em campo de texto
function isEditableElement(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (target.isContentEditable) return true;
  return false;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  tone = "default",
  isPinned = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  // Ajusta texto se for ação de fixar/desfixar
  const computedConfirmText = React.useMemo(() => {
    if (confirmText.toLowerCase().includes("fixar")) {
      return isPinned ? "Desfixar" : "Fixar";
    }
    return confirmText;
  }, [confirmText, isPinned]);

  // trava scroll do body enquanto modal está aberto
  React.useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // foca no "Cancelar" para UX/teclado
    requestAnimationFrame(() => cancelRef.current?.focus());

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // atalhos de teclado (Escape cancela, Enter confirma)
  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // não interferir com digitação em campos
      if (isEditableElement(e.target)) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }

      // Enter: confirma (mas evita repetir quando tecla é segurada)
      if (e.key === "Enter" && !e.repeat) {
        e.preventDefault();
        onConfirm();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  const titleId = "confirm-dialog-title";
  const descId = "confirm-dialog-desc";

  const dialog = (
    <div
      className="fixed inset-0 z-[2147483647] flex items-center justify-center px-4"
      style={{
        backgroundColor: "rgba(0,0,0,0.45)",
      }}
      aria-modal="true"
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onPointerDown={(e) => {
        // clique no backdrop fecha
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className={cn(
          "w-full max-w-md overflow-hidden rounded-2xl border border-white/10",
        )}
        style={{
          backgroundColor: "#13508d",
          boxShadow:
            "0 18px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4">
          <div id={titleId} className="text-sm font-semibold text-white/95">
            {title}
          </div>

          {description ? (
            <div id={descId} className="mt-1 text-sm text-white/70">
              {description}
            </div>
          ) : null}
        </div>

        <div className="h-px bg-white/10" />

        <div className="flex items-center justify-end gap-2 px-5 py-4">
          <button
            ref={cancelRef}
            type="button"
            className="rounded-xl px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={cn(
              "rounded-xl px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60",
              tone === "danger"
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-white/10 text-white hover:bg-white hover:text-sky-900",
            )}
            onClick={onConfirm}
          >
            {computedConfirmText}
          </button>
        </div>
      </div>
    </div>
  );

  if (!mounted) return null;
  return createPortal(dialog, document.body);
}

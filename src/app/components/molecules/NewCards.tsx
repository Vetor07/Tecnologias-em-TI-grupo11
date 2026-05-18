"use client";

import React from "react";
import { MessageSquarePlus } from "lucide-react";

type Theme = {
  primary: string;
  secondary: string;
  white: string;

  bg: string;
  border: string;

  hover: string;
  hoverGlow: string;
  hoverStrong: string;

  accent: string;
  accentBg: string;
  accentRing: string;

  text: string;
  textMuted: string;
  textSoft: string;
};

function cn(...xs: Array<string | undefined | false>) {
  return xs.filter(Boolean).join(" ");
}

export function NewChatCard({
  title = "Novo chat",
  subtitle = "Criar uma nova conversa",
  theme,
  onClick,
  className,
  disabled = false,
}: {
  title?: string;
  subtitle?: string;
  theme: any;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = React.useState(false);

  const handleMouseEnter = React.useCallback(() => setHovered(true), []);
  const handleMouseLeave = React.useCallback(() => setHovered(false), []);
  const handleFocus = React.useCallback(() => setHovered(true), []);
  const handleBlur = React.useCallback(() => setHovered(false), []);

  const baseBg = "rgba(255,255,255,0.06)";
  const baseBoxShadow =
    "0 14px 30px rgba(0,0,0,0.16), inset 0 0 0 1px rgba(255,255,255,0.04)";

  const hoverBoxShadow = `inset 0 0 0 1px ${theme.accentRing}, 0 22px 58px rgba(0,0,0,0.26), 0 0 0 4px rgba(147,197,253,0.10)`;

  const iconWrapBaseShadow = "inset 0 0 0 1px rgba(255,255,255,0.06)";
  const iconWrapHoverShadow = `inset 0 0 0 1px ${theme.accentRing}, 0 10px 22px rgba(0,0,0,0.18)`;

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        "group flex w-full items-center rounded-xl px-3 py-3 text-left cursor-pointer mt-1",
        "transition-[transform,background-color,box-shadow] duration-200 ease-out",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
      style={{
        backgroundColor: hovered ? theme.accentBg : baseBg,
        border: `1px solid ${hovered ? theme.accentRing : theme.border}`,
        boxShadow: hovered ? hoverBoxShadow : baseBoxShadow,
        transform: hovered ? "translateY(-2px)" : "translateY(0px)",
      }}
      onClick={disabled ? undefined : onClick}
      onMouseEnter={disabled ? undefined : handleMouseEnter}
      onMouseLeave={disabled ? undefined : handleMouseLeave}
      onFocus={disabled ? undefined : handleFocus}
      onBlur={disabled ? undefined : handleBlur}
    >
      {/* gap menor pra deixar o texto mais próximo do ícone */}
      <div className="flex items-center gap-2.5">
        <div
          className="grid h-9 w-9 place-items-center rounded-xl"
          style={{
            backgroundColor: hovered ? "rgba(255,255,255,0.10)" : baseBg,
            boxShadow: hovered ? iconWrapHoverShadow : iconWrapBaseShadow,
          }}
        >
          <div
            className="grid h-5 w-5 place-items-center transition-colors duration-200"
            style={{
              color: hovered ? theme.secondary : "rgba(255,255,255,0.90)",
            }}
          >
            <MessageSquarePlus className="h-5 w-5" />
          </div>
        </div>

        <div className="min-w-0">
          <div
            className="truncate text-sm font-semibold leading-tight"
            style={{ color: theme.text }}
          >
            {title}
          </div>

          {subtitle ? (
            <div
              className="truncate text-xs leading-tight"
              style={{ color: theme.textSoft }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    </button>
  );
}

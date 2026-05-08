"use client";

import React from "react";
import { tv } from "tailwind-variants";
import { SendHorizontal } from "lucide-react";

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

type Props = {
  placeholder?: string;

  /** agora opcionais (pra permitir <ChatInputText />) */
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;

  disabled?: boolean;
  shade?: "primary" | "error";

  /** dispara ao clicar no botão (ou Enter) */
  onSend?: (text: string) => void;

  /** se true, desabilita o botão quando value está vazio */
  disableSendWhenEmpty?: boolean;
};

export default function ChatInputText({
  placeholder,
  value,
  disabled = false,
  shade = "primary",
  onChange,
  onSend,
  disableSendWhenEmpty = true,
}: Props) {
  const [internalValue, setInternalValue] = React.useState("");

  const currentValue = value ?? internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    if (value === undefined) setInternalValue(e.target.value);
  };

  const handleSend = () => {
    if (!onSend) return;
    onSend(currentValue);

    // limpa somente quando estiver usando state interno
    if (value === undefined) setInternalValue("");
  };

  const sendDisabled =
    disabled ||
    !onSend ||
    (disableSendWhenEmpty && currentValue.trim().length === 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;

    // evita submit de form e comportamentos padrão
    e.preventDefault();

    if (sendDisabled) return;
    handleSend();
  };

  return (
    <div className={chatInputStyle({ shade, disabled })}>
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
  );
}

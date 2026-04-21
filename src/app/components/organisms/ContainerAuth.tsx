"use client";

import React from "react";
import { tv } from "tailwind-variants";
import BorderButton from "../atoms/BorderButton";
import FullButton from "../atoms/FullButton";
import InputText from "../atoms/InputText";
import { Eye, EyeOff } from "lucide-react";

type AuthMode = "login" | "register";

const authFormStyle = tv({
  slots: {
    container: `
      w-full max-w-md
      flex flex-col
      gap-6
    `,
    title: `text-4xl font-semibold text-[#1E4F8A]`,
    subtitle: `text-sm text-slate-600`,
    form: `flex flex-col gap-4`,
    actions: `
      flex flex-col sm:flex-row
      gap-2
      sm:items-center
      sm:justify-start
    `,
    footer: `text-xs text-slate-500 mt-auto`,
  },
});

export default function ContainerAuth({
  mode,
  onToggleMode,
}: {
  mode: AuthMode;
  onToggleMode: () => void;
}) {
  const s = authFormStyle();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (mode === "register" && password !== confirmPassword) {
      // aqui você pode trocar por toast etc.
      alert("As senhas não coincidem.");
      return;
    }

    if (mode === "login") console.log({ mode, email, password });
    else console.log({ mode, email, password, confirmPassword });
  }

  return (
    <div className={s.container()}>
      <header className="flex flex-col gap-1">
        <h1 className={s.title()}>
          {mode === "login" ? "Entrar" : "Cadastrar"}
        </h1>
        <p className={s.subtitle()}>
          {mode === "login"
            ? "Acesse sua conta com seu e-mail e senha."
            : "Crie sua conta com seu e-mail e uma senha."}
        </p>
      </header>

      <form className={s.form()} onSubmit={handleSubmit}>
        <InputText
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* senha */}
        <div className="relative">
          <InputText
            placeholder="Senha"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* confirmar senha só no cadastro */}
        {mode === "register" && (
          <InputText
            placeholder="Confirmar senha"
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}

        <div className={s.actions()}>
          <FullButton>{mode === "login" ? "Entrar" : "Criar conta"}</FullButton>

          <BorderButton type="button" onClick={onToggleMode}>
            {mode === "login" ? "Cadastrar-se" : "Já tenho conta"}
          </BorderButton>
        </div>
      </form>

      <p className={s.footer()}>
        © 2026 Smart News. Todos os direitos reservados.
      </p>
    </div>
  );
}

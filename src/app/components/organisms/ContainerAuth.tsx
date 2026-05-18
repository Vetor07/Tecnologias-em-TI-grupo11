"use client";

import React, { useMemo, useState } from "react";
import { tv } from "tailwind-variants";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

import BorderButton from "../atoms/BorderButton";
import FullButton from "../atoms/FullButton";
import InputText from "../atoms/InputText";

import { loginWithEmail, registerWithEmail } from "@/src/lib/firebase/auth";
import { afterSuccessfulLogin } from "@/src/app/hooks/afterLogin";
import { isFirestoreProfileCreated } from "@/src/app/utils/profileFirestore";

type AuthMode = "login" | "register";

const authFormStyle = tv({
  slots: {
    container: `w-full max-w-md flex flex-col gap-6`,
    title: `text-4xl font-semibold text-[#1E4F8A]`,
    subtitle: `text-sm text-slate-600`,
    form: `flex flex-col gap-4`,
    actions: `flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-start`,
    footer: `text-xs text-slate-500 mt-auto`,
    error: `text-sm text-red-600`,
  },
});

function isValidEmail(email: string) {
  return /^(?!.*\.\.)(?!.*\.$)[^\W][\w.%+-]{0,63}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
    email,
  );
}

function friendlyFirebaseError(code?: string) {
  switch (code) {
    case "auth/invalid-credential":
      return "E-mail ou senha inválidos.";
    case "auth/user-not-found":
      return "Usuário não encontrado.";
    case "auth/wrong-password":
      return "Senha incorreta.";
    case "auth/too-many-requests":
      return "Muitas tentativas. Aguarde um pouco e tente novamente.";
    case "auth/email-already-in-use":
      return "Este e-mail já está em uso.";
    case "auth/weak-password":
      return "Senha fraca. Use pelo menos 6 caracteres.";
    case "auth/invalid-email":
      return "E-mail inválido.";
    case "auth/network-request-failed":
      return "Falha de rede. Verifique sua conexão.";
    default:
      return "Não foi possível autenticar. Tente novamente.";
  }
}

export default function ContainerAuth({
  mode,
  onToggleMode,
}: {
  mode: AuthMode;
  onToggleMode: () => void;
}) {
  const s = authFormStyle();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submitLabel = useMemo(() => {
    if (loading) return "Carregando...";
    return mode === "login" ? "Entrar" : "Criar conta";
  }, [loading, mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) return setErrorMsg("Informe seu e-mail.");
    if (!isValidEmail(trimmedEmail))
      return setErrorMsg("Informe um e-mail válido.");

    if (!password) return setErrorMsg("Informe sua senha.");
    if (password.length < 6)
      return setErrorMsg("A senha deve ter pelo menos 6 caracteres.");

    if (mode === "register") {
      if (!confirmPassword) return setErrorMsg("Confirme sua senha.");
      if (password !== confirmPassword)
        return setErrorMsg("As senhas não coincidem.");
    }

    try {
      setLoading(true);

      const user =
        mode === "login"
          ? await loginWithEmail(trimmedEmail, password)
          : await registerWithEmail({ email: trimmedEmail, password });

      // Marca que já logou nesse device (para seu fluxo atual)
      afterSuccessfulLogin();

      // Decide rota com base no Firestore
      const created = await isFirestoreProfileCreated(user.uid);

      if (!created) {
        router.push("/interests");
      } else {
        router.push("/");
      }

      router.refresh();
    } catch (err: any) {
      console.error("Firebase auth error:", err);
      setErrorMsg(friendlyFirebaseError(err?.code));
    } finally {
      setLoading(false);
    }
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
          type="email"
        />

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

        {mode === "register" && (
          <InputText
            placeholder="Confirmar senha"
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}

        {errorMsg && <p className={s.error()}>{errorMsg}</p>}

        <div className={s.actions()}>
          <FullButton type="submit" disabled={loading}>
            {submitLabel}
          </FullButton>

          <BorderButton type="button" onClick={onToggleMode} disabled={loading}>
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

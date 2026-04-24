"use client";

// ============================================
// 1. IMPORTAÇÕES
// ============================================
import React from "react";
import { tv } from "tailwind-variants";
import BorderButton from "../atoms/BorderButton";
import FullButton from "../atoms/FullButton";
import InputText from "../atoms/InputText";
import { Eye, EyeOff } from "lucide-react"; // Ícones para mostrar/ocultar senha

// ============================================
// 2. DEFINIÇÃO DE TIPOS
// ============================================
// Define os modos possíveis do formulário de autenticação
type AuthMode = "login" | "register";

// ============================================
// 3. ESTILOS DO FORMULÁRIO DE AUTENTICAÇÃO
// ============================================
// Utilizando tailwind-variants com slots para diferentes partes do componente
const authFormStyle = tv({
  slots: {
    // Container principal - envolve todo o formulário
    container: `
      w-full max-w-md          // Largura total com máximo de 448px
      flex flex-col           // Layout flexível em coluna
      gap-6                   // Espaçamento de 1.5rem entre elementos filhos
    `,

    // Título principal do formulário
    title: `
      text-4xl                // Texto muito grande (2.25rem)
      font-semibold           // Peso semi-negrito
      text-[#1E4F8A]         // Azul escuro (cor institucional)
    `,

    // Subtítulo com descrição do formulário
    subtitle: `
      text-sm                 // Texto pequeno (0.875rem)
      text-slate-600          // Cinza escuro
    `,

    // Estilos do formulário em si
    form: `
      flex flex-col           // Layout em coluna
      gap-4                   // Espaçamento de 1rem entre campos
    `,

    // Container dos botões de ação
    actions: `
      flex flex-col sm:flex-row  // Coluna no mobile, linha no desktop
      gap-2                      // Espaçamento pequeno entre botões
      sm:items-center            // Centraliza verticalmente no desktop
      sm:justify-start           // Alinha à esquerda no desktop
    `,

    // Rodapé com direitos autorais
    footer: `
      text-xs                // Texto extra pequeno (0.75rem)
      text-slate-500         // Cinza médio
      mt-auto                // Margem automática no topo (empurra para baixo)
    `,
  },
});

// ============================================
// 4. COMPONENTE PRINCIPAL
// ============================================
/**
 * ContainerAuth - Componente de formulário de autenticação
 *
 * @description
 * Formulário completo para login e cadastro de usuários.
 * Inclui validação de senha, toggle de visibilidade de senha,
 * e alternância entre modo login e cadastro.
 *
 * @features
 * - Login com email e senha
 * - Cadastro com email, senha e confirmação de senha
 * - Validação de senhas iguais no cadastro
 * - Botão para mostrar/ocultar senha
 * - Design responsivo (mobile-first)
 * - Alternância entre modos sem recarregar página
 */
export default function ContainerAuth({
  mode, // Modo atual: "login" ou "register"
  onToggleMode, // Função para alternar entre os modos
}: {
  mode: AuthMode;
  onToggleMode: () => void;
}) {
  // Instancia os estilos definidos anteriormente
  const s = authFormStyle();

  // ============================================
  // 5. ESTADOS DO COMPONENTE
  // ============================================
  const [email, setEmail] = React.useState(""); // Email do usuário
  const [password, setPassword] = React.useState(""); // Senha
  const [confirmPassword, setConfirmPassword] = React.useState(""); // Confirmação de senha (só cadastro)
  const [showPassword, setShowPassword] = React.useState(false); // Controla visibilidade da senha

  // ============================================
  // 6. FUNÇÃO DE SUBMISSÃO
  // ============================================
  /**
   * Manipula o envio do formulário
   * - Valida se as senhas coincidem no modo de cadastro
   * - Loga os dados no console (substituir por chamada API real)
   */
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // Previne recarregamento da página

    // Validação específica para o modo de cadastro
    if (mode === "register" && password !== confirmPassword) {
      // TODO: Substituir alert por componente toast/snackbar
      alert("As senhas não coincidem.");
      return; // Interrompe o envio se as senhas não coincidem
    }

    // Simula envio dos dados (substituir por chamada à API)
    if (mode === "login") {
      console.log({
        mode, // "login"
        email, // Email do usuário
        password, // Senha do usuário
      });
      // TODO: Chamar API de login
      // await signIn({ email, password });
    } else {
      console.log({
        mode, // "register"
        email, // Email do usuário
        password, // Senha escolhida
        confirmPassword, // Confirmação de senha
      });
      // TODO: Chamar API de cadastro
      // await signUp({ email, password });
    }
  }

  // ============================================
  // 7. RENDERIZAÇÃO DO COMPONENTE
  // ============================================
  return (
    <div className={s.container()}>
      {/* ===== CABEÇALHO ===== */}
      <header className="flex flex-col gap-1">
        {/* Título dinâmico baseado no modo */}
        <h1 className={s.title()}>
          {mode === "login" ? "Entrar" : "Cadastrar"}
        </h1>

        {/* Subtítulo descritivo */}
        <p className={s.subtitle()}>
          {mode === "login"
            ? "Acesse sua conta com seu e-mail e senha."
            : "Crie sua conta com seu e-mail e uma senha."}
        </p>
      </header>

      {/* ===== FORMULÁRIO ===== */}
      <form className={s.form()} onSubmit={handleSubmit}>
        {/* CAMPO DE EMAIL */}
        <InputText
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* CAMPO DE SENHA COM BOTÃO DE VISIBILIDADE */}
        <div className="relative">
          <InputText
            placeholder="Senha"
            type={showPassword ? "text" : "password"} // Alterna entre texto e senha
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {/* Botão para mostrar/ocultar senha */}
          <button
            type="button" // Importante: não submete o formulário
            onClick={() => setShowPassword((p) => !p)} // Alterna o estado
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} // Acessibilidade
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* CAMPO DE CONFIRMAÇÃO DE SENHA (APENAS NO CADASTRO) */}
        {mode === "register" && (
          <InputText
            placeholder="Confirmar senha"
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}

        {/* ===== BOTÕES DE AÇÃO ===== */}
        <div className={s.actions()}>
          {/* Botão principal (submit) */}
          <FullButton>{mode === "login" ? "Entrar" : "Criar conta"}</FullButton>

          {/* Botão secundário para alternar modo */}
          <BorderButton type="button" onClick={onToggleMode}>
            {mode === "login" ? "Cadastrar-se" : "Já tenho conta"}
          </BorderButton>
        </div>
      </form>

      {/* ===== RODAPÉ ===== */}
      <p className={s.footer()}>
        © 2026 Smart News. Todos os direitos reservados.
      </p>
    </div>
  );
}

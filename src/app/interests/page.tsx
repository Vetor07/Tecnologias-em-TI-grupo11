"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

import InterestsSelector from "../components/molecules/InterestsSelector";
import { auth } from "../../lib/firebase/auth";
import { saveUserProfileToFirestore } from "../utils/profileFirestore";

const DEFAULT_INTERESTS = [
  "Música",
  "Filmes",
  "Séries",
  "Política",
  "Tecnologia",
  "Esportes",
  "Economia",
  "Games",
  "Ciência",
  "Saúde",
  "Moda",
  "Arte",
  "Cultura Pop",
  "Viagem",
  "Gastronomia",
  "Educação",
  "Negócios",
  "Meio ambiente",
];

export default function CreateProfilePage() {
  const router = useRouter();
  const interests = useMemo(() => DEFAULT_INTERESTS, []);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    firstName.trim().length >= 2 &&
    lastName.trim().length >= 2 &&
    selected.length >= 1;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Preencha nome e sobrenome e selecione pelo menos 1 interesse.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError("Você precisa estar logado para salvar seu perfil.");
      return;
    }

    setSubmitting(true);
    try {
      await saveUserProfileToFirestore({
        uid: user.uid,
        email: user.email,

        profile: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          interests: selected,
        },
      });

      router.replace("/");
    } catch (err) {
      console.error(err);
      setError("Não foi possível salvar seu perfil. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-white">
      {/* Background: clean, só com luzes suaves */}
      <div className="relative min-h-screen overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-secondary/35 blur-3xl"
          animate={{ x: [0, 18, 0], y: [0, 12, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-28 h-[420px] w-[420px] rounded-full bg-secondary/25 blur-3xl"
          animate={{ x: [0, -16, 0], y: [0, -10, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-24 h-56 w-56 -translate-x-1/2 rounded-full bg-secondary/20 blur-3xl"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Content */}
        <div className="relative mx-auto w-full max-w-6xl px-6 py-10 sm:py-14">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-primary/70">Quase lá</p>
              <h1 className="mt-1 text-3xl sm:text-4xl font-semibold text-primary leading-tight">
                Monte seu perfil
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-primary/70">
                Escolha seus interesses para deixar o SmartNews mais eficiente
                para você. <br />É rápido e você pode mudar depois.
              </p>
            </div>
          </motion.header>

          {/* Só o card da direita, centralizado */}
          <div className="mt-8 flex justify-center">
            <motion.section
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="w-full max-w-3xl"
            >
              <div className="rounded-3xl border border-primary/10 bg-white shadow-[0_22px_70px_rgba(0,0,0,0.08)] overflow-hidden">
                <div className="px-6 sm:px-8 py-6 border-b border-primary/10 bg-white">
                  <h2 className="text-xl sm:text-2xl font-semibold text-primary">
                    Seus interesses
                  </h2>
                  <p className="mt-2 text-sm text-primary/70">
                    Você pode atualizar mais tarde.
                  </p>
                </div>

                <form onSubmit={onSubmit} className="px-6 sm:px-8 py-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="grid gap-2 text-sm font-semibold text-primary/90">
                      Nome
                      <motion.input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Nome"
                        autoComplete="given-name"
                        whileFocus={{ scale: 1.01 }}
                        className={[
                          "w-full rounded-2xl px-4 py-3 outline-none",
                          "border border-primary/15",
                        ].join(" ")}
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-semibold text-primary/90">
                      Sobrenome
                      <motion.input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Sobrenome"
                        autoComplete="family-name"
                        whileFocus={{ scale: 1.01 }}
                        className={[
                          "w-full rounded-2xl px-4 py-3 outline-none",
                          "border border-primary/15",
                        ].join(" ")}
                      />
                    </label>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-baseline justify-between gap-4 mb-3">
                      <h3 className="text-base font-semibold text-primary">
                        Interesses
                      </h3>
                    </div>

                    <div className="flex justify-center">
                      <div className="w-full max-w-xl">
                        <InterestsSelector
                          options={interests}
                          value={selected}
                          onChange={setSelected}
                        />
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        className="mt-5 rounded-2xl border border-primary/15 bg-secondary/30 px-4 py-3 text-sm text-primary"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.22 }}
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <motion.button
                      type="submit"
                      disabled={!canSubmit || submitting}
                      whileHover={
                        canSubmit && !submitting ? { y: -1 } : undefined
                      }
                      whileTap={
                        canSubmit && !submitting ? { scale: 0.98 } : undefined
                      }
                      className={[
                        "rounded-2xl px-5 py-3 font-semibold text-white",
                        "bg-primary",
                        "shadow-[0_12px_30px_rgba(30,79,138,0.18)]",
                        !canSubmit || submitting
                          ? "opacity-60 cursor-not-allowed"
                          : "cursor-pointer hover:opacity-95",
                      ].join(" ")}
                    >
                      {submitting ? "Salvando..." : "Salvar perfil"}
                    </motion.button>
                  </div>
                </form>
              </div>

              <motion.div
                className="mt-4 flex items-center justify-between gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.22, duration: 0.35 }}
              >
                <span className="text-xs text-primary/60">
                  SmartNews • Perfil
                </span>
              </motion.div>
            </motion.section>
          </div>
        </div>
      </div>
    </main>
  );
}

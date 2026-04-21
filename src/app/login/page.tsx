"use client";

import { useEffect, useMemo, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import AOS from "aos";
import "aos/dist/aos.css";
import { motion } from "framer-motion";

import ContainerAuth from "../components/organisms/ContainerAuth";
import SmartNewsTextLogoWhite from "../../../public/SmartNewsTextLogoWhite.svg";

import Woman from "../assets/icons/MulherLendoJornal.jpg";
import Woman2 from "../assets/icons/MulherLendoJornal2.jpg";
import Woman3 from "../assets/icons/MulherLendoJornal3.jpg";

import Woman4 from "../assets/icons/MulherLendoJornal4.jpg";
import Woman5 from "../assets/icons/MulherLendoJornal5.jpg";
import Woman6 from "../assets/icons/MulherLendoJornal6.jpg";

type AuthMode = "login" | "register";

/**
 * Crossfade SEM revelar o fundo:
 * - Mantém SEMPRE uma imagem base (prev) renderizada embaixo
 * - A imagem atual entra por cima com fade-in
 * - Nunca fica "vazio" entre trocas
 */
function BlobCrossfade({
  images,
  index,
  alt,
}: {
  images: StaticImageData[];
  index: number;
  alt: string;
}) {
  const [baseIndex, setBaseIndex] = useState(index);

  // Quando mudar, atualiza a base depois que a atual terminou de entrar
  useEffect(() => {
    const t = setTimeout(() => setBaseIndex(index), 650);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base (nunca some) */}
      <Image
        src={images[baseIndex]}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 460px, 360px"
        className="object-cover object-center"
        priority
      />

      {/* Atual (entra por cima) */}
      <motion.div
        key={index}
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        <Image
          src={images[index]}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 460px, 360px"
          className="object-cover object-center"
          priority
        />
      </motion.div>
    </div>
  );
}

export default function Page() {
  const [mode, setMode] = useState<AuthMode>("login");

  const womanImages = useMemo(() => [Woman, Woman2, Woman3], []);
  const manImages = useMemo(() => [Woman4, Woman5, Woman6], []);
  const [currentImage, setCurrentImage] = useState(0);

  // AOS
  useEffect(() => {
    AOS.init({ duration: 1850, once: false });
    AOS.refresh();
  }, []);

  // troca de imagem (assumindo ambos têm o mesmo tamanho)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % womanImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [womanImages.length]);

  function toggleMode() {
    setMode((prev) => (prev === "login" ? "register" : "login"));
  }

  const blobClassName = [
    "relative w-[360px] h-[360px] lg:w-[460px] lg:h-[460px]",
    "overflow-hidden",
    "rounded-[63%_37%_55%_45%/38%_55%_45%_62%]",
    "border-2 border-white/80",
    "shadow-[0_22px_70px_rgba(0,0,0,0.28)]",
    "before:content-[''] before:absolute before:inset-[-14px]",
    "before:rounded-[58%_42%_62%_38%/40%_60%_40%_60%]",
    "before:border-2 before:border-white/40",
    "before:rotate-[-8deg] before:scale-[1.02]",
    "before:pointer-events-none",
    "after:content-[''] after:absolute after:inset-[-24px]",
    "after:rounded-[66%_34%_50%_50%/46%_52%_48%_54%]",
    "after:border-2 after:border-white/25",
    "after:rotate-[10deg] after:scale-[1.04]",
    "after:pointer-events-none",
  ].join(" ");

  return (
    <main className="min-h-screen w-full bg-white">
      <div className="min-h-screen w-full overflow-hidden">
        {/* trilho: 2 telas lado a lado */}
        <motion.div
          className="min-h-screen w-[200%] flex"
          animate={{ x: mode === "register" ? "-50%" : "0%" }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        >
          {/* =========================
              TELA 1: LOGIN (Woman)
             ========================= */}
          <div className="w-1/2 min-h-screen grid grid-cols-1 md:grid-cols-2">
            {/* banner */}
            <section className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-[#256cb5] via-[#1E4F8A] to-[#0B2F5B] text-white">
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/15 blur-3xl rounded-full" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#93c5fd]/20 blur-3xl rounded-full" />

              <div data-aos="fade-up" className="absolute top-8 left-8 z-10">
                <Image
                  src={SmartNewsTextLogoWhite}
                  alt="SmartNews"
                  className="w-74 h-auto"
                  priority
                />
              </div>

              <div className="relative z-10 w-full flex flex-col items-center justify-center text-center px-14 py-12">
                <div data-aos="zoom-in" className={blobClassName}>
                  <BlobCrossfade
                    images={womanImages}
                    index={currentImage}
                    alt="Mulher lendo jornal"
                  />
                </div>

                <div
                  data-aos="fade-up"
                  data-aos-delay="150"
                  className="mt-6 flex flex-col gap-3 max-w-xl"
                >
                  <h2 className="text-3xl font-semibold leading-tight">
                    As notícias que importam,
                    <br />
                    no tempo que importa.
                  </h2>

                  <p className="text-white/85 text-base leading-relaxed">
                    Receba um resumo claro e rápido do que aconteceu hoje — tudo
                    para caber no seu tempo.
                  </p>
                </div>
              </div>
            </section>

            {/* form */}
            <section className="flex items-center justify-center px-6 py-12 bg-white">
              <ContainerAuth mode="login" onToggleMode={toggleMode} />
            </section>
          </div>

          {/* =========================
              TELA 2: CADASTRO (Man)
             ========================= */}
          <div className="w-1/2 min-h-screen grid grid-cols-1 md:grid-cols-2">
            {/* form */}
            <section className="flex items-center justify-center px-6 py-12 bg-white">
              <ContainerAuth mode="register" onToggleMode={toggleMode} />
            </section>

            {/* banner */}
            <section className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-[#256cb5] via-[#1E4F8A] to-[#0B2F5B] text-white">
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/15 blur-3xl rounded-full" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#93c5fd]/20 blur-3xl rounded-full" />

              <div data-aos="fade-up" className="absolute top-8 left-8 z-10">
                <Image
                  src={SmartNewsTextLogoWhite}
                  alt="SmartNews"
                  className="w-74 h-auto"
                  priority
                />
              </div>

              <div className="relative z-10 w-full flex flex-col items-center justify-center text-center px-14 py-12">
                <div data-aos="zoom-in" className={blobClassName}>
                  <BlobCrossfade
                    images={manImages}
                    index={currentImage}
                    alt="Homem lendo jornal"
                  />
                </div>

                <div
                  data-aos="fade-up"
                  data-aos-delay="150"
                  className="mt-6 flex flex-col gap-3 max-w-xl"
                >
                  <h2 className="text-3xl font-semibold leading-tight">
                    Bem-vindo(a),
                    <br />
                    vamos criar sua conta.
                  </h2>

                  <p className="text-white/85 text-base leading-relaxed">
                    Em poucos passos você começa a receber os resumos das
                    notícias que mais importam pra você.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

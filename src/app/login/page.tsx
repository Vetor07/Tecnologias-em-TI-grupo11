"use client";

// ============================================
// 1. IMPORTAÇÕES E DEPENDÊNCIAS
// ============================================
import { useEffect, useMemo, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import AOS from "aos"; // Animate On Scroll library
import "aos/dist/aos.css"; // Estilos do AOS
import { motion } from "framer-motion"; // Animações avançadas

// Componentes locais
import ContainerAuth from "../components/organisms/ContainerAuth";
import SmartNewsTextLogoWhite from "../../../public/SmartNewsTextLogoWhite.svg";

// Imagens do banner - Mulheres lendo jornal
import Woman from "../assets/icons/MulherLendoJornal.jpg";
import Woman2 from "../assets/icons/MulherLendoJornal2.jpg";
import Woman3 from "../assets/icons/MulherLendoJornal3.jpg";

// Imagens do banner - Homens lendo jornal
import Woman4 from "../assets/icons/MulherLendoJornal4.jpg";
import Woman5 from "../assets/icons/MulherLendoJornal5.jpg";
import Woman6 from "../assets/icons/MulherLendoJornal6.jpg";

// ============================================
// 2. DEFINIÇÃO DE TIPOS
// ============================================
type AuthMode = "login" | "register";

// ============================================
// 3. COMPONENTE DE CROSSFADE PARA IMAGENS
// ============================================
/**
 * BlobCrossfade - Componente que faz transição suave entre imagens
 *
 * @description
 * Cria um efeito de crossfade (fade-in/fade-out) entre imagens,
 * garantindo que nunca haja um momento "vazio" durante a transição.
 * Uma imagem base sempre permanece visível enquanto a nova entra.
 *
 * @technique
 * - Base: imagem sempre renderizada (nunca desaparece)
 * - Overlay: nova imagem entra com fade sobre a base
 * - Delay: atualiza a base apenas após a transição completar
 */
function BlobCrossfade({
  images, // Array de imagens para fazer o ciclo
  index, // Índice da imagem atual
  alt, // Texto alternativo para acessibilidade
}: {
  images: StaticImageData[];
  index: number;
  alt: string;
}) {
  // Estado para armazenar o índice da imagem base (sempre visível)
  const [baseIndex, setBaseIndex] = useState(index);

  // Quando o índice muda, espera a animação terminar para atualizar a base
  useEffect(() => {
    const timeoutId = setTimeout(() => setBaseIndex(index), 650);
    return () => clearTimeout(timeoutId);
  }, [index]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Imagem BASE - sempre visível, nunca desaparece */}
      <Image
        src={images[baseIndex]}
        alt={alt}
        fill // Preenche todo o container pai
        sizes="(min-width: 1024px) 460px, 360px" // Responsivo
        className="object-cover object-center"
        priority // Carrega prioritariamente
      />

      {/* Imagem ATUAL - entra por cima com animação de fade */}
      <motion.div
        key={index} // Força recriação quando o índice muda
        className="absolute inset-0"
        initial={{ opacity: 0 }} // Começa invisível
        animate={{ opacity: 1 }} // Termina totalmente visível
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

// ============================================
// 4. COMPONENTE PRINCIPAL DA PÁGINA
// ============================================
/**
 * Page - Página de autenticação com animações e design moderno
 *
 * @description
 * Página completa de login/cadastro com:
 * - Transição suave entre os dois modos (slide horizontal)
 * - Efeito de crossfade nas imagens de fundo
 * - Animação de scroll (AOS)
 * - Design responsivo (mobile/desktop)
 * - Formulários integrados com ContainerAuth
 *
 * @features
 * - Layout lado a lado: banner + formulário
 * - Banner com imagens em loop (3 segundos)
 * - Formas orgânicas (blob) com bordas animadas
 * - Gradientes e efeitos de blur
 * - Transições suaves com Framer Motion
 */
export default function Page() {
  // ============================================
  // 5. ESTADOS DO COMPONENTE
  // ============================================
  const [mode, setMode] = useState<AuthMode>("login"); // Modo atual (login/register)

  // Arrays de imagens para cada contexto (memorizados para evitar recriação)
  const womanImages = useMemo(() => [Woman, Woman2, Woman3], []);
  const manImages = useMemo(() => [Woman4, Woman5, Woman6], []);

  // Índice da imagem atual no carrossel
  const [currentImage, setCurrentImage] = useState(0);

  // ============================================
  // 6. EFEITOS COLATERAIS (useEffect)
  // ============================================

  /**
   * Inicializa a biblioteca AOS (Animate On Scroll)
   * Permite animações quando elementos entram na viewport
   */
  useEffect(() => {
    AOS.init({
      duration: 1850, // Duração da animação em ms
      once: false, // Permite animar novamente ao rolar para cima
    });
    AOS.refresh(); // Atualiza após carregamento
  }, []);

  /**
   * Carrossel de imagens - troca a cada 3 segundos
   * Ciclo infinito através do array de imagens
   */
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % womanImages.length);
    }, 3000); // Troca a cada 3 segundos

    return () => clearInterval(intervalId);
  }, [womanImages.length]);

  // ============================================
  // 7. FUNÇÕES AUXILIARES
  // ============================================

  /**
   * Alterna entre os modos login e cadastro
   * Dispara a animação de slide horizontal
   */
  function toggleMode() {
    setMode((prev) => (prev === "login" ? "register" : "login"));
  }

  // ============================================
  // 8. ESTILOS DO BLOB (FORMA ORGÂNICA)
  // ============================================
  /**
   * Classe CSS para criar um efeito de "blob" (forma orgânica)
   * Múltiplas camadas de bordas com rotação para efeito 3D
   *
   * Estrutura:
   * - Camada base: forma irregular com border-radius customizado
   * - Pseudo-elemento ::before: segunda camada com rotação
   * - Pseudo-elemento ::after: terceira camada com rotação inversa
   * - Efeitos: sombras, bordas semi-transparentes
   */
  const blobClassName = [
    "relative w-[360px] h-[360px] lg:w-[460px] lg:h-[460px]",
    "overflow-hidden",
    "rounded-[63%_37%_55%_45%/38%_55%_45%_62%]", // Forma orgânica
    "border-2 border-white/80", // Borda branca semi-transparente
    "shadow-[0_22px_70px_rgba(0,0,0,0.28)]", // Sombra suave

    // Primeira camada decorativa (::before)
    "before:content-[''] before:absolute before:inset-[-14px]",
    "before:rounded-[58%_42%_62%_38%/40%_60%_40%_60%]",
    "before:border-2 before:border-white/40",
    "before:rotate-[-8deg] before:scale-[1.02]",
    "before:pointer-events-none",

    // Segunda camada decorativa (::after)
    "after:content-[''] after:absolute after:inset-[-24px]",
    "after:rounded-[66%_34%_50%_50%/46%_52%_48%_54%]",
    "after:border-2 after:border-white/25",
    "after:rotate-[10deg] after:scale-[1.04]",
    "after:pointer-events-none",
  ].join(" ");

  // ============================================
  // 9. RENDERIZAÇÃO PRINCIPAL
  // ============================================
  return (
    <main className="min-h-screen w-full bg-white">
      <div className="min-h-screen w-full overflow-hidden">
        {/* 
          TRILHO DE TELAS LADO A LADO
          - Largura total: 200% (2 telas)
          - Animação de slide baseada no mode
          - Login: x=0% (mostra primeira tela)
          - Cadastro: x=-50% (desliza para segunda tela)
        */}
        <motion.div
          className="min-h-screen w-[200%] flex"
          animate={{ x: mode === "register" ? "-50%" : "0%" }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        >
          {/* ============================================
              TELA 1: LOGIN
               - Banner com imagens de mulheres
               - Formulário de login
          ============================================ */}
          <div className="w-1/2 min-h-screen grid grid-cols-1 md:grid-cols-2">
            {/* BANNER LATERAL (Desktop) */}
            <section className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-[#256cb5] via-[#1E4F8A] to-[#0B2F5B] text-white">
              {/* Efeitos decorativos de blur */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/15 blur-3xl rounded-full" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#93c5fd]/20 blur-3xl rounded-full" />

              {/* Logo no topo esquerdo */}
              <div data-aos="fade-up" className="absolute top-8 left-8 z-10">
                <Image
                  src={SmartNewsTextLogoWhite}
                  alt="SmartNews"
                  className="w-74 h-auto"
                  priority
                />
              </div>

              {/* Conteúdo central do banner */}
              <div className="relative z-10 w-full flex flex-col items-center justify-center text-center px-14 py-12">
                {/* Blob com imagem em crossfade */}
                <div data-aos="zoom-in" className={blobClassName}>
                  <BlobCrossfade
                    images={womanImages}
                    index={currentImage}
                    alt="Mulher lendo jornal"
                  />
                </div>

                {/* Texto descritivo */}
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

            {/* FORMULÁRIO DE LOGIN */}
            <section className="flex items-center justify-center px-6 py-12 bg-white">
              <ContainerAuth mode="login" onToggleMode={toggleMode} />
            </section>
          </div>

          {/* ============================================
              TELA 2: CADASTRO
               - Formulário de cadastro
               - Banner com imagens de homens
          ============================================ */}
          <div className="w-1/2 min-h-screen grid grid-cols-1 md:grid-cols-2">
            {/* FORMULÁRIO DE CADASTRO */}
            <section className="flex items-center justify-center px-6 py-12 bg-white">
              <ContainerAuth mode="register" onToggleMode={toggleMode} />
            </section>

            {/* BANNER LATERAL (Desktop) */}
            <section className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-[#256cb5] via-[#1E4F8A] to-[#0B2F5B] text-white">
              {/* Efeitos decorativos de blur */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/15 blur-3xl rounded-full" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#93c5fd]/20 blur-3xl rounded-full" />

              {/* Logo no topo esquerdo */}
              <div data-aos="fade-up" className="absolute top-8 left-8 z-10">
                <Image
                  src={SmartNewsTextLogoWhite}
                  alt="SmartNews"
                  className="w-74 h-auto"
                  priority
                />
              </div>

              {/* Conteúdo central do banner */}
              <div className="relative z-10 w-full flex flex-col items-center justify-center text-center px-14 py-12">
                {/* Blob com imagem em crossfade */}
                <div data-aos="zoom-in" className={blobClassName}>
                  <BlobCrossfade
                    images={manImages}
                    index={currentImage}
                    alt="Homem lendo jornal"
                  />
                </div>

                {/* Texto descritivo específico para cadastro */}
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

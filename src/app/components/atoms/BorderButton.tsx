import { tv } from "tailwind-variants";

// ============================================
// 1. DEFINIÇÃO DOS ESTILOS DO BOTÃO
// ============================================
// Utilizando tailwind-variants para criar variantes de estilo
// Isso permite gerenciar diferentes estados e aparências do botão
const borderButtonStyle = tv({
  // Estilos base que sempre serão aplicados
  base: `
    // Layout e posicionamento
    inline-flex items-center justify-center 
    px-6 py-2                      // Padding horizontal e vertical
    whitespace-nowrap              // Impede quebra de linha no texto
    
    // Bordas
    border-2 border-solid          // Borda de 2px sólida
    border-[#256cb5]              // Cor da borda azul padrão
    
    // Tipografia
    text-base                      // Tamanho base do texto
    font-medium                    // Peso médio da fonte
    rounded-xl                     // Bordas arredondadas
    
    // Sombras e efeitos
    shadow-sm                      // Sombra sutil
    
    // Cores (estado padrão)
    text-[#256cb5]                // Texto azul
    bg-transparent                // Fundo transparente
    
    // Hover - quando o mouse passa por cima
    hover:text-white              // Texto branco no hover
    hover:bg-[#256cb5]           // Fundo azul no hover
    
    // Transições para efeitos suaves
    transition duration-200 ease  // Duração de 200ms com easing suave
  `,

  // ============================================
  // 2. VARIAÇÕES DE ESTILO
  // ============================================
  variants: {
    // Variação de tonalidade/cores do botão
    shade: {
      // Versão primária (padrão) - sem estilos adicionais
      // pois os estilos base já são os primários
      primary: "",

      // Versão de erro - com cores vermelhas
      error: `
        border-red-600              // Borda vermelha
        text-red-600               // Texto vermelho
        hover:bg-red-600          // Fundo vermelho no hover
        hover:text-white          // Texto branco no hover
      `,
    },

    // Variação de estado desabilitado
    disabled: {
      true: `
        opacity-50                 // 50% de opacidade
        cursor-not-allowed        // Cursor indicando "não permitido"
      `,
      false: `
        cursor-pointer            // Cursor de clique padrão
      `,
    },
  },

  // ============================================
  // 3. VALORES PADRÃO
  // ============================================
  defaultVariants: {
    shade: "primary", // Por padrão, usa a variante primary
    disabled: false, // Por padrão, botão está habilitado
  },
});

// ============================================
// 4. DEFINIÇÃO DOS TIPOS DAS PROPS
// ============================================
type Props = {
  // Conteúdo interno do botão (texto ou elementos React)
  children?: React.ReactNode;

  // Variação de cor do botão
  shade?: "primary" | "error";

  // Estado desabilitado
  disabled?: boolean;

  // Tipo do botão HTML (submit, button, reset)
  // @deprecated - não está sendo utilizado
  type?: any;

  // Função callback quando o botão é clicado
  onClick?: () => void;
};

// ============================================
// 5. COMPONENTE PRINCIPAL
// ============================================
/**
 * BorderButton - Componente de botão com borda e fundo transparente
 *
 * @example
 * // Botão primário (padrão)
 * <BorderButton>Clique aqui</BorderButton>
 *
 * @example
 * // Botão de erro
 * <BorderButton shade="error">Cancelar</BorderButton>
 *
 * @example
 * // Botão desabilitado
 * <BorderButton disabled={true}>Enviar</BorderButton>
 */
const BorderButton = ({
  children, // Conteúdo do botão
  shade, // Variação de cor (primary/error)
  disabled, // Estado desabilitado
  onClick, // Função de clique
}: Props) => {
  return (
    <button
      // Aplica os estilos dinâmicos baseados nas props
      className={borderButtonStyle({ shade, disabled })}
      // Passa a função de callback para o evento de clique
      onClick={onClick}
      // Desabilita o botão quando disabled=true
      disabled={disabled}

      // O tipo padrão é "button" para evitar submits indesejados
      // Se quiser permitir type personalizado, adicione: type={type}
    >
      {children}
    </button>
  );
};

// ============================================
// 6. EXPORTAÇÃO DO COMPONENTE
// ============================================
export default BorderButton;

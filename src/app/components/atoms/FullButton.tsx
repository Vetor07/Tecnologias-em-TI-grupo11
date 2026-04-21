import { tv } from "tailwind-variants";

// ============================================
// 1. DEFINIÇÃO DOS ESTILOS DO BOTÃO (VERSÃO CHEIA)
// ============================================
// Utilizando tailwind-variants para criar variantes de estilo
// Este é um botão com fundo preenchido (versão cheia)
const FullbuttonStyle = tv({
  // Estilos base que sempre serão aplicados
  base: `
    // Layout e posicionamento
    inline-flex items-center      // Display flex inline com alinhamento centralizado
    px-6 py-2                     // Padding horizontal (1.5rem) e vertical (0.5rem)
    
    // Bordas
    border-2 border-solid         // Borda de 2px sólida
    border-[#FFFFFF]              // Borda branca
    
    // Tipografia
    text-base                     // Tamanho base do texto
    font-medium                   // Peso médio da fonte
    rounded-xl                    // Bordas arredondadas (border-radius grande)
    
    // Sombras e efeitos
    shadow-sm                     // Sombra sutil
    
    // Cores (estado padrão)
    text-white                    // Texto branco
    bg-[#256cb5]                 // Fundo azul (cor primária)
    
    // Hover - quando o mouse passa por cima
    hover:bg-[#93c5fd]          // Fundo azul claro no hover
    hover:border-[#93c5fd]      // Borda azul clara no hover
    
    // Transições para efeitos suaves
    transition duration-200 ease // Duração de 200ms com easing suave
    
    // Cursor padrão
    cursor-pointer               // Cursor de clique (mãozinha)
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
        bg-red-600                // Fundo vermelho
        hover:bg-red-700         // Fundo vermelho mais escuro no hover
        focus:ring-red-500       // Anel de foco vermelho (acessibilidade)
      `,
    },

    // Variação de estado desabilitado
    disabled: {
      true: `
        opacity-50                // 50% de opacidade
        cursor-not-allowed       // Cursor indicando "não permitido"
      `,
      false: `
        cursor-pointer           // Cursor de clique padrão
      `,
    },
  },

  // ============================================
  // 3. VALORES PADRÃO
  // ============================================
  defaultVariants: {
    shade: "primary", // Por padrão, usa a variante primary
    // Nota: disabled não tem valor padrão, então será undefined
  },
});

// ============================================
// 4. DEFINIÇÃO DOS TIPOS DAS PROPS
// ============================================
type Props = {
  // Conteúdo interno do botão (texto ou elementos React)
  children?: React.ReactNode;

  // Variação de cor do botão
  // primary: azul (padrão)
  // error: vermelho
  shade?: "primary" | "error";

  // Estado desabilitado - quando true, botão não pode ser clicado
  disabled?: boolean;

  // Função callback executada quando o botão é clicado
  onClick?: () => void;
};

// ============================================
// 5. COMPONENTE PRINCIPAL
// ============================================
/**
 * FullButton - Componente de botão com fundo preenchido (versão cheia)
 *
 * @description
 * Botão com estilo sólido, fundo colorido e texto branco.
 * Ideal para ações primárias e principais chamadas para ação (CTAs).
 *
 * @example
 * // Botão primário (padrão - azul)
 * <FullButton>Enviar formulário</FullButton>
 *
 * @example
 * // Botão de erro (vermelho)
 * <FullButton shade="error">Excluir item</FullButton>
 *
 * @example
 * // Botão desabilitado
 * <FullButton disabled={true}>Processando...</FullButton>
 *
 * @example
 * // Com função de clique
 * <FullButton onClick={() => console.log('Clicou!')}>
 *   Clique aqui
 * </FullButton>
 */
const FullButton = ({
  children, // Conteúdo do botão
  shade, // Variação de cor (primary/error)
  disabled, // Estado desabilitado
  onClick, // Função de clique
}: Props) => {
  return (
    <button
      // Aplica os estilos dinâmicos baseados nas props
      // Nota: disabled pode ser undefined, mas tv lida bem com isso
      className={FullbuttonStyle({ shade, disabled })}
      // Passa a função de callback para o evento de clique
      onClick={onClick}
      // Desabilita o botão quando disabled=true
      // Isso também previne que onClick seja chamado
      disabled={disabled}
    >
      {children}
    </button>
  );
};

// ============================================
// 6. EXPORTAÇÃO DO COMPONENTE
// ============================================
export default FullButton;

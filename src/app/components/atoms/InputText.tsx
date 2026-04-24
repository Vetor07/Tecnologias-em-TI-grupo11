import { tv } from "tailwind-variants";

// ============================================
// 1. DEFINIÇÃO DOS ESTILOS DO INPUT
// ============================================
// Utilizando tailwind-variants para criar variantes de estilo
// Componente de input com borda estilizada e fundo branco
const InputText = tv({
  // Estilos base que sempre serão aplicados
  base: `
    // Layout e posicionamento
    inline-flex items-center justify-center
    px-6 py-2                     // Padding horizontal (1.5rem) e vertical (0.5rem)
    w-full                        // Largura total (100% do container pai)
    
    // Bordas
    border-2 border-solid         // Borda de 2px sólida
    border-[#256cb5]             // Cor da borda azul padrão
    
    // Tipografia
    text-base                     // Tamanho base do texto
    font-medium                   // Peso médio da fonte
    rounded-xl                    // Bordas arredondadas (border-radius grande)
    
    // Cores
    text-[#1E4F8A]               // Texto azul escuro
    bg-white                      // Fundo branco
    
    // Placeholder (texto de exemplo)
    placeholder:text-[#256cb5]/60 // Placeholder azul com 60% de opacidade
    
    // Efeitos e estados
    outline-none                  // Remove outline padrão do navegador
    transition duration-200 ease  // Transição suave para todos os estados
    
    // Cursor padrão
    // Nota: cursor-text será aplicado via variante disabled:false
  `,

  // ============================================
  // 2. VARIAÇÕES DE ESTILO
  // ============================================
  variants: {
    // Variação de tonalidade/cores do input
    shade: {
      // Versão primária (padrão) - sem estilos adicionais
      // pois os estilos base já são os primários
      primary: "",

      // Versão de erro - com cores vermelhas para indicar validação falha
      error: `
        border-red-600            // Borda vermelha
        text-red-600             // Texto vermelho
        placeholder:text-red-400 // Placeholder vermelho mais claro
        focus:border-red-500    // Borda vermelha mais escura quando em foco
      `,
    },

    // Variação de estado desabilitado
    disabled: {
      true: `
        opacity-50               // 50% de opacidade
        cursor-not-allowed      // Cursor indicando "não permitido"
      `,
      false: `
        cursor-text            // Cursor indicador de texto (I-beam)
      `,
    },
  },

  // ============================================
  // 3. VALORES PADRÃO
  // ============================================
  defaultVariants: {
    shade: "primary", // Por padrão, usa a variante primary
    disabled: false, // Por padrão, input está habilitado
  },
});

// ============================================
// 4. DEFINIÇÃO DOS TIPOS DAS PROPS
// ============================================
type Props = {
  // Texto de exemplo mostrado quando o input está vazio
  placeholder?: string;

  // Valor atual do input (para controle de estado)
  value?: string;

  // Tipo do input HTML (text, password, email, number, etc.)
  // Padrão: "text" se não especificado
  type?: string;

  // Variação de cor do input
  // primary: azul (padrão)
  // error: vermelho (para validações)
  shade?: "primary" | "error";

  // Estado desabilitado - quando true, input não pode ser editado
  disabled?: boolean;

  // Função callback executada quando o valor do input muda
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

// ============================================
// 5. COMPONENTE PRINCIPAL
// ============================================
/**
 * BorderInput - Componente de input com borda estilizada
 *
 * @description
 * Input estilizado com borda azul, fundo branco e efeitos de transição.
 * Ideal para formulários, campos de texto, email, senha, etc.
 * Suporta estados de erro e desabilitado.
 *
 * @example
 * // Input básico
 * <BorderInput placeholder="Digite seu nome" />
 *
 * @example
 * // Input com estado de erro
 * <BorderInput
 *   shade="error"
 *   placeholder="Email inválido"
 *   value="email@errado"
 * />
 *
 * @example
 * // Input desabilitado
 * <BorderInput
 *   disabled={true}
 *   placeholder="Campo bloqueado"
 *   value="Valor fixo"
 * />
 *
 * @example
 * // Input controlado com React state
 * const [email, setEmail] = useState('');
 * <BorderInput
 *   type="email"
 *   placeholder="Seu email"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 * />
 *
 * @example
 * // Input de senha
 * <BorderInput
 *   type="password"
 *   placeholder="Digite sua senha"
 * />
 *
 * @example
 * // Input numérico
 * <BorderInput
 *   type="number"
 *   placeholder="Idade"
 *   onChange={(e) => console.log(e.target.value)}
 * />
 */
const BorderInput = ({
  placeholder, // Texto de exemplo
  value, // Valor controlado
  shade, // Variação de cor (primary/error)
  disabled, // Estado desabilitado
  type, // Tipo do input (text, password, email, etc.)
  onChange, // Função de mudança de valor
}: Props) => {
  return (
    <input
      // Aplica os estilos dinâmicos baseados nas props
      className={InputText({ shade, disabled })}
      // Texto de placeholder (exemplo)
      placeholder={placeholder}
      // Valor atual do input (para componentes controlados)
      value={value}
      // Tipo do input (text, password, email, number, etc.)
      // Se não fornecido, o navegador usa "text" como padrão
      type={type}
      // Função chamada quando o usuário digita algo
      onChange={onChange}
      // Desabilita o input quando disabled=true
      // Previne edição e interação
      disabled={disabled}
    />
  );
};

// ============================================
// 6. EXPORTAÇÃO DO COMPONENTE
// ============================================
export default BorderInput;

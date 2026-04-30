# [Smart News]

## Sobre o Projeto

**Projeto:** [Resumo de Notícias 📰]

**Problema que resolve:** [Dificuldade de acompanhar notícias relevantes em meio ao grande volume de informações disponíveis diariamente.]

## Integrantes

| Nome                | GitHub               |
| ------------------- | -------------------- |
| [Samuel Bueno]      | [@Buenosamu]         |
| [Vitor Cortelacci]  | [@Vitor07]           |
| [Fabricio Oliveira] | [@oliveirafabriciop] |

## Arquitetura

```mermaid
flowchart LR
    %% Usuário final
    U[ Usuário] --> FE

    %% Camada de apresentação
    subgraph CLIENTE[👤 Camada de Apresentação]
        FE[💻 Front-end]
    end

    %% Orquestração
    subgraph ORQUESTRA[⚙️ Camada de Orquestração]
        N8N[⚙️ N8N]
    end

    %% Integrações externas
    subgraph BACKEND[🧩 Camada de Integração]
        API[🌐 API SSR / gnews.io]
        GEM[🧠 Gemini AI]
    end

    %% Fluxo principal
    FE -- HTTP / Webhook --> N8N
    N8N -- REST API --> API
    API -- Prompt / Dados --> GEM
    GEM -- Resposta --> FE
```
## Como funciona

   Entrada: O usuario informa suas preferencias sobre noticias.
   
   
   Processamento: O sistema verifica as preferencias do usuario e busta sobre noticias relacionasdas com o que foi informado,que depois de encontradas são resumidas para serem usadas como respostas.
  
   
   Saída: O usuario recebe como resposta noticias gerais resumidas sobre oque foi escolido como preferencia.

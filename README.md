<<<<<<< HEAD
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
=======
# [Smart News]

## Sobre o Projeto
**Projeto:** [Resumo de Notícias 📰]
**Problema que resolve:** [Dificuldade de acompanhar notícias relevantes em meio ao grande volume de informações disponíveis diariamente.]

## Integrantes
| Nome | GitHub |
|------|--------|
| [Samuel Bueno] | [@Buenosamu] |
| [Vitor Cortelacci] | [@Vitor07] |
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
        API[🌐 API SSR / Reddit]
        GEM[🧠 Gemini AI]
    end

    %% Fluxo principal
    FE -- HTTP / Webhook --> N8N
    N8N -- REST API --> API
    API -- Prompt / Dados --> GEM
    GEM -- Resposta --> FE
>>>>>>> 86a5faa8b011db931da0a66e933f3243824da9d5

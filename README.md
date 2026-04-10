# Tecnologias-em-TI-grupo11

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
A[FrontEnd] --> B[N8N]
B --> C[API do SSR / Reddit] --> D[Gemini AI] --> A[FrontEnd]

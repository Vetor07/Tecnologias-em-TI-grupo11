# Smart News 📰

## Sobre o Projeto

O **Smart News** é um projeto acadêmico desenvolvido com o objetivo de facilitar o acompanhamento de notícias relevantes por meio da personalização de interesses e da utilização de inteligência artificial.

A aplicação permite que o usuário informe suas preferências sobre determinados assuntos e, a partir dessas informações, realiza buscas por notícias relacionadas, processando os conteúdos encontrados para gerar resumos de forma automatizada.

**Problema que resolve:**

A dificuldade de acompanhar notícias relevantes em meio ao grande volume de informações disponíveis diariamente, tornando o processo de busca e consumo de notícias mais prático, rápido e personalizado.

## Integrantes

Projeto desenvolvido em equipe pelos seguintes integrantes:

| Nome | GitHub |
| :--- | :--- |
| Samuel Bueno | [@BuenoSamu](https://github.com/BuenoSamu) |
| Vitor Cortelacci | [@Vetor07](https://github.com/Vetor07) |
| Fabricio Oliveira | [@oliveirafabriciop](https://github.com/oliveirafabriciop) |

## Arquitetura do Sistema

O Smart News utiliza uma arquitetura dividida em camadas, integrando a interface da aplicação, serviços de automação e ferramentas externas para realizar a busca e o processamento das notícias.

```mermaid
flowchart LR
    %% Usuário
    U[👤 Usuário] --> FE

    %% Camada de apresentação
    subgraph CLIENTE["👤 Camada de Apresentação"]
        FE["💻 Front-end"]
    end

    %% Camada de orquestração
    subgraph ORQUESTRA["⚙️ Camada de Orquestração"]
        N8N["⚙️ n8n"]
    end

    %% Camada de integração
    subgraph BACKEND["🧩 Camada de Integração"]
        API["🌐 API SSR / GNews"]
        GEM["🧠 Gemini AI"]
    end

    %% Fluxo de comunicação
    FE -->|"HTTP / Webhook"| N8N
    N8N -->|"Requisição REST"| API
    API -->|"Dados das notícias / Prompt"| GEM
    GEM -->|"Resumos gerados"| FE
```

### Componentes da Arquitetura

- **Front-end:** responsável pela interface de interação com o usuário e pela apresentação das notícias.
- **n8n:** responsável pela orquestração e automação do fluxo de processamento.
- **API SSR / GNews:** utilizada para realizar a busca e obter informações sobre notícias.
- **Gemini AI:** responsável pelo processamento dos conteúdos e pela geração dos resumos utilizando inteligência artificial.

## Como Funciona

O funcionamento do Smart News é dividido em três etapas principais:

### 1. Entrada

O usuário informa suas preferências e os assuntos sobre os quais deseja receber notícias, definindo os temas de seu interesse.

### 2. Processamento

O sistema recebe as preferências informadas e inicia o processo de busca por notícias relacionadas aos assuntos selecionados.

Após encontrar os conteúdos relevantes, as informações são encaminhadas para processamento pela inteligência artificial, que utiliza o Gemini AI para gerar resumos das notícias.

### 3. Saída

O usuário recebe notícias resumidas e organizadas de acordo com suas preferências, facilitando o acesso às informações e reduzindo o tempo necessário para acompanhar os assuntos de seu interesse.

## Objetivo do Projeto

Desenvolver uma solução que torne o acompanhamento de notícias mais acessível e personalizado, explorando a integração entre desenvolvimento web, automação de processos, APIs externas e inteligência artificial.

Além disso, o projeto busca proporcionar experiência prática em desenvolvimento colaborativo e aplicação de tecnologias da informação na resolução de problemas cotidianos.

## Contexto Acadêmico

O Smart News foi desenvolvido como parte de um projeto acadêmico da disciplina de **Tecnologias em TI**, com o objetivo de aplicar conhecimentos relacionados à integração de sistemas, automação e inteligência artificial na construção de uma solução tecnológica.

---

Projeto desenvolvido em equipe como parte de uma experiência acadêmica de **desenvolvimento de software e aplicação de tecnologias da informação**.

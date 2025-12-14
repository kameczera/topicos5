# Sistema Tutor de Idiomas Baseado em IA

## 1. Descrição Geral e Requisitos

O **Tutor de Idiomas** é uma aplicação web interativa projetada para auxiliar estudantes no aprendizado de novos idiomas (Inglês, Espanhol, Francês, etc.). O sistema atua como um parceiro de conversação inteligente, capaz de corrigir erros gramaticais, sugerir vocabulário e gerar exercícios sob demanda.

### Requisitos Principais (MVP)
- **Conversação Natural:** O sistema deve manter um diálogo coerente no idioma e nível selecionados.
- **Correção Inline:** Erros do usuário devem ser corrigidos de forma breve e educativa.
- **Sugestão de Materiais:** Integração com Portal de Dados Abertos para recomendar recursos extras.
- **Interface Responsiva:** Acessível via navegador em desktop e mobile.
- **Baixa Latência:** Respostas rápidas para manter o fluxo da conversa.

## 2. Especificação do Modelo de IA

### Construção e Seleção
Diferente de sistemas tradicionais onde modelos são treinados do zero ("from scratch"), este sistema utiliza um **Foundation Model (Modelo de Fundação)** pré-treinado, especificamente o **Google Gemini Pro**.

- **Seleção de Algoritmo:** Optou-se por um LLM (Large Language Model) devido à sua capacidade de generalização e compreensão de nuances linguísticas, superior a chatbots baseados em regras ou modelos de classificação simples.
- **Coleta e Limpeza de Dados:** Não houve etapa de treinamento (pre-training) realizada pelo time. O modelo Gemini foi treinado pelo Google em um vasto corpus de dados multimodais e multilíngues.
- **Engenharia de Prompt (Prompt Engineering):** A "construção" da inteligência específica do sistema se dá através de *System Prompts* (Instruções de Sistema). Estes prompts definem a "Persona" do tutor, regras de correção e formatação de saída.

### Treinamento, Teste e Validação
Como utilizamos um modelo pré-treinado, o foco do time foi na **Validação de Prompts**:

1.  **Testes de Prompt:** Foram criados cenários de teste (ex: usuário iniciante cometendo erro de verbo to-be) para verificar se o modelo adere às instruções de "correção gentil".
2.  **Ajuste de Parâmetros:** A temperatura foi ajustada para `0.7` para equilibrar criatividade na conversação com precisão nas correções.
3.  **Validação Ética:** O uso da API do Gemini inclui filtros de segurança nativos (contra discurso de ódio, assédio, etc.). O sistema herda essas proteções.

### Alinhamento Ético
- **Privacidade:** O sistema não armazena dados de conversação em banco de dados persistente no servidor (apenas `localStorage` no cliente e memória volátil durante a sessão).
- **Transparência:** O usuário é informado que está interagindo com uma IA.
- **Viés:** Reconhecemos que LLMs podem alucinar ou apresentar viés. O prompt de sistema instrui o modelo a ser neutro e focado estritamente no ensino do idioma.

## 3. Visão Geral da Arquitetura

A arquitetura segue o padrão **BFF (Backend for Frontend)** simplificado usando SvelteKit.

1.  **Frontend (Client):**
    - Desenvolvido em **Svelte**.
    - Responsável pela UI, gerenciamento de estado do chat e chamadas ao Portal de Dados Abertos.
2.  **Backend (Serverless Function / Proxy):**
    - Endpoint SvelteKit (`/api/chat`).
    - Atua como proxy seguro para a **Gemini API**, protegendo a chave de API (`GOOGLE_API_KEY`).
    - Injeta o *System Prompt* antes de enviar a mensagem do usuário ao modelo.
3.  **Serviços Externos:**
    - **Google Gemini API:** Motor de inteligência.
    - **Portal de Dados Abertos:** Fonte de materiais complementares (simulado via fetch HTTP).

## 4. Testes do Sistema

Os testes realizados focaram na funcionalidade e integração:

- **Testes Manuais de Aceitação:** O time realizou conversas simuladas em diferentes níveis (Iniciante, Avançado) para validar a adaptação do vocabulário.
- **Teste de Carga (Básico):** Verificação do tempo de resposta da API (meta de < 3s).
- **Teste de Interface:** Verificação da responsividade em larguras de tela móveis e desktop.
- **Teste de Segurança:** Tentativas de "Jailbreak" (fazer o tutor sair do personagem) foram mitigadas reforçando o System Prompt.

## 5. Acesso e Instruções de Uso

### URL de Acesso
O sistema pode ser executado localmente.
URL: `http://localhost:5173`

### Instruções de Instalação e Execução

1.  **Pré-requisitos:** Node.js instalado.
2.  **Instalação:**
    ```bash
    npm install
    ```
3.  **Configuração:**
    - Crie um arquivo `.env` na raiz.
    - Adicione sua chave: `GOOGLE_API_KEY=sua_chave_aqui`
4.  **Execução:**
    ```bash
    npm run dev
    ```
5.  **Uso:**
    - Abra o navegador no endereço indicado.
    - Selecione o idioma e nível.
    - Comece a conversar!
    - Clique em "Suggested Materials" para ver recursos extras.
# topicos5

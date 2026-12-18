# 🚀 GitHub Organizer

**GitHub Organizer** é um painel open-source e self-hosted para organizar e priorizar **issues do GitHub** com **Inteligência Artificial**. Ele adiciona a qualquer repositório um **quadro Kanban**, um **gestor de milestones**, um **dashboard gerencial com estimativa de horas** e **gráficos & métricas** — tudo rodando em um servidor Node.js/Express leve, com páginas estáticas simples (sem build, sem lock-in de framework).

🇺🇸 Read in English: [README.md](README.md)

---

## Por que usar o GitHub Organizer?

As Issues do GitHub puro não oferecem:
- Um **Kanban por prioridade** (P0–P3) com coluna de backlog dedicada e busca em tempo real.
- Uma **explicação em 1 parágrafo gerada por IA** para qualquer issue — contexto, problema e impacto esperado.
- Um **dashboard para gestores** que estima as **horas de engenharia do mês** a partir da complexidade das issues e do volume de commits.
- **Gráficos e métricas** com períodos flexíveis (7d/14d/30d/90d/6m/1a/personalizado) e agrupamento por dia/semana/mês.
- **Modo escuro**, **seletor de idioma PT/EN** e páginas estáticas sem dependências, que você pode hospedar onde quiser.

Funciona com **qualquer repositório GitHub** ao qual você tenha acesso — basta apontar para `owner/repo` e um token.

---

## ✨ Funcionalidades

1. **📋 Listagem de Issues (`/`)**
   - Atribuição de milestone e prioridade em linha, direto na tabela.
   - Layout em largura estendida (`96%`), busca/filtro em tempo real por título, número ou label.
   - Alternância de modo Dark / Light com persistência.

2. **📌 Kanban de Prioridades (`/kanban.html`)**
   - Painel dividido: coluna de **Backlog** dedicada (sem prioridade) com busca em tempo real, e quadro com colunas de prioridade (**P3 - Baixa**, **P2 - Média**, **P1 - Alta**, **P0 - Crítica**).
   - Cards compactos (máx. 2 linhas) para visualizar dezenas de issues sem rolagem excessiva.
   - **🤖 Explicação por IA em 1 parágrafo** em modal — clique em qualquer card para ver do que se trata, o problema/necessidade e o impacto esperado.

3. **📊 Dashboard Gestor & Estimativa de Horas (`/dashboard.html`)**
   - **💾 Persistência local inteligente** — dados e métricas ficam em cache em `data/dashboard_cache.json` para carregamento instantâneo.
   - **🔄 Sincronização sob demanda** — clique em "Sincronizar Dados (IA)" para buscar dados novos do GitHub e recalcular a análise de esforço.
   - **⏱️ Estimativa de horas do mês** — a IA avalia a complexidade textual das issues junto com o volume de commits/arquivos alterados para gerar uma média ponderada das horas de desenvolvimento da equipe.
   - **Gráficos executivos** — commits mensais, proporção de issues e fluxo de criadas x concluídas.

4. **📈 Gráficos & Métricas (`/analytics.html`)**
   - Filtros por período (7d, 14d, 30d, 90d, 6 meses, 1 ano, customizado).
   - Agrupamento por dia, semana ou mês.
   - Alternância entre gráficos de barras e linhas.
   - Detalhamento de cada issue e commit com links diretos.

5. **🎯 Milestones (`/milestones.html`)**
   - Quadro estilo Kanban para milestones, com reordenação de colunas por arraste, barras de progresso e datas de entrega.

6. **🌐 Seletor de idioma PT/EN** em todas as páginas (persistido por navegador), além de suporte completo a **modo escuro**.

7. **💡 Board (`/board.html`)** — lista no estilo "feature requests" com resumos de IA, todas as labels, status do GitHub Projects, dependências (bloqueada por / bloqueando) e abas *Novos*, *Antigas >3 meses* e *Top* (P0/P1 ou bugs). Tem botão para **atualizar todos os resumos de IA** e mostra a data da última geração.
8. **📄 Página da issue (`/issue.html?number=N`)** — página no estilo post, com resumo de IA, descrição, dependências, comentários, atividade recente, cartão do projeto e edição de prioridade/meta.
9. **🗂️ Projeto (`/status.html`)** — roadmap simples do seu GitHub Project: **Próximas (Ready) → Em andamento → Em revisão**.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js 18 ou superior
- Git / GitHub CLI (`gh`) autenticado **ou** um Token de Acesso Pessoal (PAT) do GitHub

### 1. Instalação das Dependências
```bash
npm install
```

### 2. Configuração do `.env`
```bash
cp .env.example .env
```
Edite o `.env` e defina ao menos:
```env
GITHUB_REPO=owner/repo
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> 💡 Dá para dispensar o `.env`: na primeira visita o **assistente de configuração** pede o token do GitHub e o provedor de IA e testa os dois (veja [Assistente de configuração](#-assistente-de-configuração-como-funciona-agora)).

### 3. Iniciando a Aplicação
```bash
npm start
```
Ou em modo de desenvolvimento:
```bash
npm run dev
```

Acesse no navegador:
- **Lista de Issues:** [http://localhost:3000/](http://localhost:3000/)
- **Kanban de Prioridades:** [http://localhost:3000/kanban.html](http://localhost:3000/kanban.html)
- **Dashboard Gestor:** [http://localhost:3000/dashboard.html](http://localhost:3000/dashboard.html)
- **Gráficos & Métricas:** [http://localhost:3000/analytics.html](http://localhost:3000/analytics.html)
- **Milestones:** [http://localhost:3000/milestones.html](http://localhost:3000/milestones.html)

---

## 🧭 Assistente de configuração (como funciona agora)

Na primeira vez que você abre o app em um navegador, aparece uma **janela de configuração que bloqueia a tela inteira** até você concluir e testar. Ela não tem botão de fechar, não fecha com `Esc` e não dá para pular:

1. **Passo 1 — GitHub.** Informe o token do GitHub e o repositório (`dono/nome`) e clique em **Testar conexão**. O passo só libera depois do teste dar certo (mostra com qual usuário você conectou e avisa se o token não tem o escopo `project`).
2. **Passo 2 — IA.** Escolha o provedor (Google Gemini, OpenAI/compatível ou Ollama), informe a chave/URL e o modelo e clique em **Testar conexão**. O botão **Concluir** só libera depois que a IA responder. Se não quiser IA, use **Continuar sem IA** — o app passa a usar resumos automáticos simples.

Detalhes:
- **Os prompts são automáticos.** O assistente não pede prompts: os prompts padrão (resumo da demanda em linguagem simples para o gestor, estimativa de horas do mês) são usados automaticamente. Dá para personalizá-los depois em **Configuração IA**.
- **Onde fica salvo.** Token, repositório e configuração de IA ficam **somente no seu navegador** (`localStorage`) e são enviados a cada requisição. Nada é guardado nas variáveis de ambiente do servidor nem compartilhado com outros visitantes. Limpar os dados do site (ou usar outro navegador/computador) mostra o assistente de novo.
- **Reabre sozinho.** Se a API responder *"token do GitHub necessário"* (HTTP 401), o assistente abre novamente.
- **Reconfigurar quando quiser** pelo botão **Configuração IA** (telas Lista e Kanban).

### Publicação aberta (ex.: Vercel)

Dá para publicar o app e deixar qualquer pessoa usar pelo navegador. Para isso ser seguro, quando roda na Vercel (variável `VERCEL` presente) o servidor entra em **modo público**:
- **Nenhum segredo do servidor é usado.** `GITHUB_TOKEN*` e chaves de LLM (`GEMINI_API_KEY`, `OPENAI_*`, `OLLAMA_*`) do ambiente são ignorados. **Não cadastre essas variáveis** no projeto da Vercel — cada visitante traz as próprias credenciais pelo assistente.
- **Toda rota `/api` exige o token do GitHub do próprio visitante** (senão responde `401`). Só as páginas (HTML estático) são públicas, e elas não contêm dados.
- **Os dados são isolados por visitante.** Configuração, resumos, títulos sugeridos, dashboard e caches em memória são separados por um hash do token de cada pessoa, então ninguém vê dados de outra.
- Cada pessoa só enxerga os repositórios a que o próprio token dá acesso.

Na Vercel você pode manter `GITHUB_REPO` (é só o nome do repositório padrão, não é segredo).


---

## ⚙️ Configuração da Inteligência Artificial

O GitHub Organizer suporta múltiplos provedores de IA com fallback automático para o motor heurístico integrado, caso nenhuma IA esteja configurada ou acessível.

### Opção 1: Ollama próprio (local ou servidor/proxy privado)
Se você roda seu próprio servidor Ollama (localmente, na sua rede, ou detrás de um proxy/Tailscale):

1. **Escolha um nome de cliente/projeto:** ex: `meu-projeto`. É enviado no header `X-Client-Name`, útil se você usa um proxy de monitoramento na frente do Ollama.
2. **Aponte para o seu servidor**, ex: `http://localhost:11434` (padrão) ou a URL privada/proxy que você usa.
3. **Configuração via Interface ou `.env`:**
   - **Pela Interface Web:** abra o modal de Configuração de IA (ícone de engrenagem) e preencha URL, modelo e nome do cliente.
   - **No arquivo `.env`:**
     ```env
     OLLAMA_URL=http://localhost:11434
     OLLAMA_CLIENT_NAME=meu-projeto
     OLLAMA_MODEL=gemma3:12b
     OLLAMA_API_KEY=
     ```
4. **Streaming com API compatível com OpenAI:** para medir tokens em streaming, envie `"stream_options": { "include_usage": true }`.

> 💡 **Nota:** Se as credenciais do Ollama não forem informadas ou estiverem incorretas, o sistema continua funcionando com o **Motor Heurístico Integrado**, indicando isso na interface.

### Opção 2: Google Gemini (gratuito)
1. Obtenha uma chave gratuita no [Google AI Studio](https://aistudio.google.com/).
2. Adicione ao `.env`:
   ```env
   GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxx
   GEMINI_MODEL=gemini-1.5-flash
   ```

### Opção 3: OpenAI / qualquer gateway compatível
```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

---

## 🔑 Configuração do GitHub

**No navegador (recomendado, e o único modo em publicações abertas):** use o assistente acima. Crie um token em [github.com/settings/tokens](https://github.com/settings/tokens/new?scopes=repo,project&description=GitHub%20Organizer) com:
- `repo` — ler/atualizar issues, labels e milestones;
- `project` — ler o **status do GitHub Projects (v2)** (Ready, In progress, In review…). Sem ele tudo funciona, menos o status do projeto.

**Rodando localmente (alternativa opcional):** quando o servidor *não* está na Vercel, ele também consegue achar um token sozinho, nesta ordem de prioridade: cabeçalho do cliente (navegador) → `data/github_config.json` → `GITHUB_TOKEN` / `GITHUB_TOKEN_CLASSIC` / `GITHUB_TOKEN_FINE` no `.env` → GitHub CLI local (`gh auth login`).

```env
GITHUB_REPO=owner/repo
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 📐 Como Funciona o Cálculo de Horas do Mês

Quando a sincronização é disparada no **Dashboard Gestor**:
1. O backend coleta todas as issues movimentadas ou criadas no último mês.
2. O backend coleta os commits do mês e analisa a amostragem de volume de arquivos alterados e linhas modificadas.
3. Os dados são enviados ao modelo de IA configurado (ou processados pelo motor heurístico calibrado) com os seguintes critérios:
   - **Componente de Issues:** complexidade do escopo textual, requisitos, labels (bug vs feature vs refatoração) e prioridades (P0/P1/P2/P3).
   - **Componente de Commits:** volume de arquivos modificados, adições/remoções de código e frequência de entregas.
   - **Média Ponderada:** estimativa final em horas com parágrafo analítico justificando o cálculo.
4. O resultado é armazenado em `data/dashboard_cache.json`, garantindo visualização instantânea nas visitas seguintes.

---

## 🔒 Notas de segurança e privacidade

- **Modo local:** o estado de execução (`data/*.json`) é gerado pelo app e está no **.gitignore** — nada do seu repositório, das issues ou das chaves de IA vai para o git. Nunca coloque credenciais reais em arquivos que você pretende commitar.
- **Modo público (Vercel):** as credenciais ficam só no navegador de cada visitante; o servidor não guarda segredos compartilhados e isola os dados por visitante (veja *Publicação aberta*). Como o navegador guarda o token e a chave de IA, use tokens com o mínimo de escopos (de preferência fine-grained, limitado a um repositório) e troque-os se suspeitar de exposição.
- O app não tem contas de usuário: o controle de acesso é "quem tiver um token válido do GitHub para o repositório". Se precisar restringir quem consegue sequer abrir o site, ative a Deployment Protection da Vercel.

## 🤝 Contribuindo

Issues e pull requests são bem-vindos. Este projeto não possui dependência de nenhuma empresa, repositório ou infraestrutura específica — foi pensado para funcionar com qualquer repositório GitHub.

## 📄 Licença

ISC

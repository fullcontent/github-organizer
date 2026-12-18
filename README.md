# 🚀 GitHub Organizer

**GitHub Organizer** is a self-hosted, open-source dashboard for organizing and prioritizing **GitHub issues** with **AI**. It gives any repository a **Kanban board**, a **milestone tracker**, a **manager dashboard with effort/hours estimation**, and **analytics & charts** — all backed by a lightweight Node.js/Express server and plain static pages (no build step, no framework lock-in).

🇧🇷 Leia em português: [README.pt-BR.md](README.pt-BR.md)

---

## Why GitHub Organizer?

Plain GitHub Issues work, but they don't give you:
- A **priority-based Kanban board** (P0–P3) with a dedicated backlog column and live search.
- A **1-paragraph AI explanation** of any issue — context, problem, and expected impact — generated on demand.
- A **manager-friendly dashboard** that estimates **monthly engineering hours** from issue complexity + commit volume.
- **Analytics & charts** with flexible time ranges (7d/14d/30d/90d/6m/1y/custom) and day/week/month grouping.
- **Dark mode**, a **PT/EN language switcher**, and zero-dependency static pages you can deploy anywhere.

It works with **any GitHub repository** you have access to — just point it at `owner/repo` and a token.

---

## ✨ Features

1. **📋 Issue List (`/`)**
   - Inline milestone and priority assignment directly in a dense, single-row table.
   - Full-width layout (`96%`), live search/filter by title, number, or label.
   - Dark / Light mode toggle with persistence.

2. **📌 Priority Kanban (`/kanban.html`)**
   - Split layout: a dedicated **Backlog** column (no priority) with live search, and a board with priority columns (**P3 – Low**, **P2 – Medium**, **P1 – High**, **P0 – Critical**).
   - Compact cards (max 2 lines) so dozens of issues fit on screen without excessive scrolling.
   - **🤖 1-paragraph AI explanation** in a modal — click any card to see what the issue is about, the problem/need, and the expected impact.

3. **📊 Manager Dashboard & Hours Estimation (`/dashboard.html`)**
   - **💾 Smart local persistence** — data and metrics are cached in `data/dashboard_cache.json` for instant loads.
   - **🔄 On-demand sync** — click "Sync Data (AI)" to pull fresh data from GitHub and recompute effort analysis.
   - **⏱️ Monthly hours estimation** — the AI evaluates issue text complexity together with commit/file-change volume to produce a weighted estimate of the team's monthly development hours.
   - **Executive charts** — monthly commits, issue mix, and created vs. closed flow.

4. **📈 Analytics & Charts (`/analytics.html`)**
   - Time-range filters (7d, 14d, 30d, 90d, 6 months, 1 year, custom).
   - Grouping by day, week, or month.
   - Bar/line chart toggle.
   - Drill-down into every issue and commit with direct links.

5. **🎯 Milestones (`/milestones.html`)**
   - Kanban-style board for milestones with drag-to-reorder columns, progress bars, and due dates.

6. **🌐 PT/EN language switcher** on every page (persisted per browser), plus full **dark mode** support.

7. **💡 Board (`/board.html`)** — a "feature requests"-style list with AI summaries, every label, the GitHub Projects status, dependencies (blocked by / blocking) and sort tabs *New*, *Older than 3 months* and *Top* (P0/P1 or bugs). Includes a button to **update all AI summaries** and shows the last generation date.
8. **📄 Issue page (`/issue.html?number=N`)** — post-style page with the AI summary, description, dependencies, comments, recent activity, project card and inline priority/milestone editing.
9. **🗂️ Project (`/status.html`)** — a simple roadmap of your GitHub Project: **Next up (Ready) → In progress → In review**.

---

## 🚀 Getting Started

### Requirements
- Node.js 18+
- Git / GitHub CLI (`gh`) authenticated, **or** a GitHub Personal Access Token (PAT)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure your environment
```bash
cp .env.example .env
```
Then edit `.env` and set at least:
```env
GITHUB_REPO=owner/repo
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> 💡 You can skip the `.env` entirely: on the first visit the **setup wizard** asks for the GitHub token and AI provider and tests them (see [First-run setup wizard](#-first-run-setup-wizard-how-it-works-now)).

### 3. Run it
```bash
npm start
```
Or in dev mode:
```bash
npm run dev
```

Open in your browser:
- **Issue List:** [http://localhost:3000/](http://localhost:3000/)
- **Priority Kanban:** [http://localhost:3000/kanban.html](http://localhost:3000/kanban.html)
- **Manager Dashboard:** [http://localhost:3000/dashboard.html](http://localhost:3000/dashboard.html)
- **Charts & Analytics:** [http://localhost:3000/analytics.html](http://localhost:3000/analytics.html)
- **Milestones:** [http://localhost:3000/milestones.html](http://localhost:3000/milestones.html)

---

## 🧭 First-run setup wizard (how it works now)

The first time you open the app in a browser, a **setup window** appears and **blocks the whole screen** until you finish and test the configuration. It cannot be closed, dismissed with `Esc`, or skipped:

1. **Step 1 — GitHub.** Paste your GitHub token and the repository (`owner/name`), then click **Test connection**. The step only unlocks after the test succeeds (it shows who you are connected as and warns if the token lacks the `project` scope).
2. **Step 2 — AI.** Pick a provider (Google Gemini, OpenAI/compatible, or Ollama), enter the key/URL and model, then click **Test connection**. **Finish** only unlocks after the AI answers successfully. If you don't want AI, choose **Continue without AI** — the app then uses simple automatic summaries.

Details:
- **Prompts are automatic.** The wizard does not ask for prompts. The built-in default prompts (issue summary written for non-technical managers, monthly hours estimate) are used automatically. You can still customize them later in **AI Settings**.
- **Where it is saved.** Token, repository and AI settings are stored **only in your browser** (`localStorage`) and sent with each request. Nothing is stored in the server's environment or shared with other visitors. Clearing the site data (or using another browser/computer) shows the wizard again.
- **Automatic re-open.** If the API ever answers *"GitHub token required"* (HTTP 401), the wizard opens again.
- **Re-configure anytime** from the **AI Settings** button (List and Kanban pages).

### Public deployment (e.g. Vercel)

You can publish the app and let anyone use it from the browser. For that to be safe, when running on Vercel (`VERCEL` env var present) the server behaves in **public mode**:
- **No server-side secrets are used.** `GITHUB_TOKEN*` and LLM keys (`GEMINI_API_KEY`, `OPENAI_*`, `OLLAMA_*`) from the environment are ignored. **Do not set them** in the Vercel project — every visitor brings their own credentials through the wizard.
- **Every `/api` route requires the visitor's own GitHub token** (otherwise `401`). Only the pages (static HTML) are public, and they contain no data.
- **Data is isolated per visitor.** Config, summaries, suggested titles, dashboard data and in-memory caches are scoped by a hash of the visitor's token, so one person never sees another's data.
- A visitor can only see the repositories their own token has access to.

In Vercel you may keep `GITHUB_REPO` (just a default repository name, not a secret).


---

## ⚙️ AI Configuration

GitHub Organizer supports multiple AI providers with automatic fallback to a built-in heuristic engine when no AI is configured or reachable.

### Option 1: Self-hosted Ollama (local or private server/proxy)
If you run your own Ollama server (locally, on your network, or behind a reverse proxy / Tailscale):

1. **Pick a client/project name** — e.g. `my-project`. It's sent in the `X-Client-Name` header, useful if you run a monitoring proxy in front of Ollama.
2. **Point to your server**, e.g. `http://localhost:11434` (default) or your own private URL/proxy.
3. **Configure via the Web UI or `.env`:**
   - **Web UI:** open the AI Settings modal (gear icon) and fill in the server URL, model, and client name.
   - **`.env`:**
     ```env
     OLLAMA_URL=http://localhost:11434
     OLLAMA_CLIENT_NAME=my-project
     OLLAMA_MODEL=gemma3:12b
     OLLAMA_API_KEY=
     ```
4. **Streaming with an OpenAI-compatible API:** to measure token usage while streaming, send `"stream_options": { "include_usage": true }`.

> 💡 **Note:** If Ollama credentials are missing or incorrect, GitHub Organizer automatically falls back to its **built-in heuristic engine**, and the UI shows a note about it.

### Option 2: Google Gemini (free tier available)
1. Get a free key at [Google AI Studio](https://aistudio.google.com/).
2. Add to `.env`:
   ```env
   GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxx
   GEMINI_MODEL=gemini-1.5-flash
   ```

### Option 3: OpenAI / any OpenAI-compatible gateway
```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

---

## 🔑 GitHub Configuration

**In the browser (recommended, and the only mode on public deployments):** use the setup wizard above. Create a token at [github.com/settings/tokens](https://github.com/settings/tokens/new?scopes=repo,project&description=GitHub%20Organizer) with:
- `repo` — read/update issues, labels and milestones;
- `project` — read the **GitHub Projects (v2) status** (Ready, In progress, In review…). Without it everything works except the project status.

**Running locally (optional fallback):** when the server is *not* on Vercel, it can also resolve a token on its own, in this priority order: client header (browser) → `data/github_config.json` → `GITHUB_TOKEN` / `GITHUB_TOKEN_CLASSIC` / `GITHUB_TOKEN_FINE` in `.env` → local GitHub CLI (`gh auth login`).

```env
GITHUB_REPO=owner/repo
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 📐 How the monthly hours estimate works

When you trigger a sync from the **Manager Dashboard**:
1. The backend collects all issues created/updated in the last month.
2. The backend collects the month's commits and samples file/line change volume.
3. That data is sent to the configured AI model (or processed by the calibrated heuristic engine) using:
   - **Issue component:** scope/requirement complexity, labels (bug vs. feature vs. refactor), priority (P0–P3).
   - **Commit component:** files changed, additions/deletions, delivery frequency.
   - **Weighted average:** a final hours estimate with a short analysis paragraph justifying the number.
4. The result is cached in `data/dashboard_cache.json` for instant loading on future visits.

---

## 🔒 Security & privacy notes

- **Local mode:** runtime state (`data/*.json`) is generated by the app and **gitignored** — nothing from your repository, issues or AI keys is committed. Never hardcode real credentials in files you intend to commit.
- **Public mode (Vercel):** credentials live only in each visitor's browser; the server keeps no shared secrets and isolates per-visitor data (see *Public deployment*). Because the browser holds the token and AI key, use tokens with the minimum scopes (ideally fine-grained, limited to one repository) and rotate them if you suspect exposure.
- The app has no user accounts: access control is "whoever has a valid GitHub token for the repository". If you need to restrict who can open the site at all, enable Vercel's Deployment Protection.

## 🤝 Contributing

Issues and pull requests are welcome. This project has no hard dependency on any specific company, repository, or infrastructure — it's designed to work with any GitHub repo out of the box.

## 📄 License

ISC

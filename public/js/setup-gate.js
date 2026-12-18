/**
 * Assistente de configuração (setup gate) do GitHub Organizer.
 *
 * Carregado automaticamente por todas as páginas (via i18n.js). Enquanto a pessoa não concluir
 * os dois passos — 1) GitHub (token + repositório) e 2) IA — e os testes não passarem,
 * uma janela bloqueia a tela: não tem botão de fechar, não fecha com Esc nem clicando fora.
 *
 * Tudo fica salvo no navegador (localStorage); os prompts da IA são os padrões do servidor (automáticos).
 */
(function () {
    'use strict';
    if (window.SetupGate) return;

    var FLAG = 'setup_done_v1';
    var lang = String(localStorage.getItem('go_lang') || navigator.language || 'pt').toLowerCase().indexOf('en') === 0 ? 'en' : 'pt';

    var T = {
        pt: {
            title: 'Configuração inicial',
            sub: 'Conecte o GitHub e a IA para começar. Leva 1 minuto e fica salvo neste navegador.',
            step: 'Passo {n} de 2',
            s1: 'GitHub',
            s2: 'Inteligência Artificial',
            tokenLabel: 'Token de acesso do GitHub',
            tokenPh: 'ghp_... ou github_pat_...',
            show: 'Mostrar', hide: 'Ocultar',
            tokenHelp: 'Crie um token com os escopos <b>repo</b> (issues) e <b>project</b> (status do projeto). <a href="https://github.com/settings/tokens/new?scopes=repo,project&description=GitHub%20Organizer" target="_blank" rel="noopener noreferrer">Criar token no GitHub</a>. Ele fica só neste navegador.',
            serverToken: 'Este servidor já tem um token configurado: deixe o campo em branco para usá-lo.',
            repoLabel: 'Repositório (dono/nome)',
            repoPh: 'dono/repositorio',
            test: 'Testar conexão',
            testing: 'Testando...',
            next: 'Continuar',
            back: 'Voltar',
            finish: 'Concluir e abrir o sistema',
            finishing: 'Salvando...',
            needTest: 'Faça o teste com sucesso para continuar.',
            ghOk: 'Conectado como @{user} · repositório {repo}',
            ghFail: 'Falha no teste: {err}',
            ghNoProject: 'Atenção: este token não tem o escopo <b>project</b>. Tudo funciona, mas o status do projeto (Ready, In progress...) não aparecerá.',
            ghFine: 'Token fine-grained: confirme que ele tem acesso de leitura/escrita a Issues e a Projects para ver o status do projeto.',
            needToken: 'Informe o token do GitHub.',
            needRepo: 'Informe o repositório no formato dono/nome.',
            aiToggle: 'Usar IA para resumos e títulos',
            aiToggleSub: 'Os prompts já vêm configurados automaticamente.',
            provider: 'Provedor',
            apiKey: 'Chave de API',
            model: 'Modelo',
            listModels: 'Listar modelos',
            modelsLoaded: '{n} modelo(s) disponível(is).',
            modelsFail: 'Não foi possível listar: {err}',
            baseUrl: 'URL base',
            ollamaUrl: 'URL do servidor Ollama',
            auth: 'Autenticação',
            authNone: 'Nenhuma', authBearer: 'Bearer token / API key', authBasic: 'Usuário e senha',
            user: 'Usuário', password: 'Senha',
            aiOk: 'IA respondeu com sucesso ({provider}, {ms} ms).',
            aiFail: 'Falha no teste da IA: {err}',
            needKey: 'Informe a chave de API.',
            needModel: 'Informe o modelo.',
            needUrl: 'Informe a URL.',
            noAI: 'Continuar sem IA',
            noAIHint: 'Sem IA o sistema usa resumos automáticos simples. Você pode ativar depois em Configuração IA.',
            aiOffInfo: 'IA desativada: os resumos serão gerados por texto automático simples.',
            savingErr: 'Não foi possível salvar: {err}'
        },
        en: {
            title: 'Initial setup',
            sub: 'Connect GitHub and AI to get started. It takes a minute and is saved in this browser.',
            step: 'Step {n} of 2',
            s1: 'GitHub',
            s2: 'Artificial Intelligence',
            tokenLabel: 'GitHub access token',
            tokenPh: 'ghp_... or github_pat_...',
            show: 'Show', hide: 'Hide',
            tokenHelp: 'Create a token with the <b>repo</b> (issues) and <b>project</b> (project status) scopes. <a href="https://github.com/settings/tokens/new?scopes=repo,project&description=GitHub%20Organizer" target="_blank" rel="noopener noreferrer">Create a token on GitHub</a>. It stays only in this browser.',
            serverToken: 'This server already has a token configured: leave the field empty to use it.',
            repoLabel: 'Repository (owner/name)',
            repoPh: 'owner/repository',
            test: 'Test connection',
            testing: 'Testing...',
            next: 'Continue',
            back: 'Back',
            finish: 'Finish and open the app',
            finishing: 'Saving...',
            needTest: 'Run the test successfully to continue.',
            ghOk: 'Connected as @{user} · repository {repo}',
            ghFail: 'Test failed: {err}',
            ghNoProject: 'Note: this token lacks the <b>project</b> scope. Everything works, but the project status (Ready, In progress...) will not show.',
            ghFine: 'Fine-grained token: make sure it has read/write access to Issues and Projects to see the project status.',
            needToken: 'Enter the GitHub token.',
            needRepo: 'Enter the repository as owner/name.',
            aiToggle: 'Use AI for summaries and titles',
            aiToggleSub: 'Prompts come preconfigured automatically.',
            provider: 'Provider',
            apiKey: 'API key',
            model: 'Model',
            listModels: 'List models',
            modelsLoaded: '{n} model(s) available.',
            modelsFail: 'Could not list: {err}',
            baseUrl: 'Base URL',
            ollamaUrl: 'Ollama server URL',
            auth: 'Authentication',
            authNone: 'None', authBearer: 'Bearer token / API key', authBasic: 'Username and password',
            user: 'Username', password: 'Password',
            aiOk: 'AI replied successfully ({provider}, {ms} ms).',
            aiFail: 'AI test failed: {err}',
            needKey: 'Enter the API key.',
            needModel: 'Enter the model.',
            needUrl: 'Enter the URL.',
            noAI: 'Continue without AI',
            noAIHint: 'Without AI the app uses simple automatic summaries. You can enable it later in AI Settings.',
            aiOffInfo: 'AI disabled: summaries will use simple automatic text.',
            savingErr: 'Could not save: {err}'
        }
    };

    function t(key, vars) {
        var s = (T[lang] && T[lang][key]) || T.pt[key] || key;
        if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
        return s;
    }
    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    var PROVIDERS = {
        gemini: { label: 'Google Gemini', sub: 'Google AI Studio', icon: 'fa-solid fa-wand-magic-sparkles', model: 'gemini-flash-lite-latest', models: ['gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-2.0-flash', 'gemini-1.5-flash'] },
        opencode: { label: 'OpenAI', sub: 'OpenAI / compatível', icon: 'fa-solid fa-bolt', model: 'gpt-4o-mini', models: ['gpt-4o-mini', 'gpt-4o'] },
        ollama: { label: 'Ollama', sub: 'Privado / local', icon: 'fa-solid fa-server', model: 'gemma3:12b', models: [] }
    };

    var state = {
        step: 1,
        gh: { tested: false, key: '', token: '', repo: '', hasServerToken: false },
        ai: { tested: false, key: '', provider: 'gemini', enabled: true },
        busy: false
    };
    var root = null;

    // ---------- estilo ----------
    var CSS = '' +
        '#sg-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.72);backdrop-filter:blur(6px);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:auto}' +
        '#sg-overlay *{box-sizing:border-box}' +
        '.sg-card{width:100%;max-width:520px;background:#fff;color:#111827;border:1px solid #e5e7eb;border-radius:16px;box-shadow:0 25px 60px rgba(0,0,0,.45);overflow:hidden}' +
        'html.dark .sg-card{background:#171717;color:#f3f4f6;border-color:#262626}' +
        '.sg-head{padding:18px 22px;border-bottom:1px solid #e5e7eb;background:#fafafa}' +
        'html.dark .sg-head{border-color:#262626;background:#0f0f0f}' +
        '.sg-head h2{margin:0;font-size:17px;font-weight:700}' +
        '.sg-head p{margin:4px 0 0;font-size:12.5px;color:#6b7280}' +
        'html.dark .sg-head p{color:#a3a3a3}' +
        '.sg-steps{display:flex;gap:8px;margin-top:14px}' +
        '.sg-pill{flex:1;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;padding:7px 10px;border-radius:9px;border:1px solid #e5e7eb;color:#6b7280;background:#fff}' +
        'html.dark .sg-pill{border-color:#262626;background:#171717;color:#a3a3a3}' +
        '.sg-pill.on{border-color:#3b82f6;color:#2563eb;background:#eff6ff}' +
        'html.dark .sg-pill.on{background:rgba(59,130,246,.12);color:#93c5fd;border-color:#3b82f6}' +
        '.sg-pill.done{color:#059669;border-color:#a7f3d0;background:#ecfdf5}' +
        'html.dark .sg-pill.done{background:rgba(16,185,129,.1);border-color:#065f46;color:#6ee7b7}' +
        '.sg-num{width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;background:currentColor}' +
        '.sg-num b{color:#fff;font-weight:700}' +
        'html.dark .sg-num b{color:#0a0a0a}' +
        '.sg-body{padding:20px 22px;display:flex;flex-direction:column;gap:14px;max-height:calc(100vh - 220px);overflow:auto}' +
        '.sg-field label{display:block;font-size:12px;font-weight:600;margin-bottom:5px}' +
        '.sg-field input,.sg-field select{width:100%;padding:9px 11px;font-size:13px;border-radius:9px;border:1px solid #d1d5db;background:#fff;color:#111827;outline:none;font-family:inherit}' +
        'html.dark .sg-field input,html.dark .sg-field select{background:#0a0a0a;border-color:#333;color:#f3f4f6}' +
        '.sg-field input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px #fff inset;-webkit-text-fill-color:#111827;caret-color:#111827}' +
        'html.dark .sg-field input:-webkit-autofill{-webkit-box-shadow:0 0 0 1000px #0a0a0a inset;-webkit-text-fill-color:#f3f4f6;caret-color:#f3f4f6}' +
        '.sg-field input:focus,.sg-field select:focus{border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,.18)}' +
        '#sg-ai-fields{display:flex;flex-direction:column;gap:14px}' +
        '.sg-row{display:flex;gap:8px}' +
        '.sg-row>*{flex:1;min-width:0}' +
        '.sg-help{font-size:11.5px;line-height:1.5;color:#6b7280;margin-top:5px}' +
        'html.dark .sg-help{color:#a3a3a3}' +
        '.sg-help a{color:#2563eb;text-decoration:underline}' +
        'html.dark .sg-help a{color:#60a5fa}' +
        '.sg-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 14px;font-size:13px;font-weight:600;border-radius:9px;border:1px solid #d1d5db;background:#f3f4f6;color:#111827;cursor:pointer;font-family:inherit;white-space:nowrap}' +
        'html.dark .sg-btn{background:#262626;border-color:#333;color:#f3f4f6}' +
        '.sg-btn:hover:not(:disabled){filter:brightness(.96)}' +
        '.sg-btn:disabled{opacity:.5;cursor:not-allowed}' +
        '.sg-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}' +
        '.sg-btn.ghost{background:transparent;border-color:transparent;color:#6b7280;font-weight:500}' +
        '.sg-btn.sm{padding:7px 10px;font-size:12px}' +
        '.sg-foot{padding:14px 22px;border-top:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fafafa}' +
        'html.dark .sg-foot{border-color:#262626;background:#0f0f0f}' +
        '.sg-msg{font-size:12.5px;line-height:1.5;padding:10px 12px;border-radius:9px;border:1px solid}' +
        '.sg-msg.ok{background:#ecfdf5;border-color:#a7f3d0;color:#065f46}' +
        'html.dark .sg-msg.ok{background:rgba(16,185,129,.1);border-color:#065f46;color:#6ee7b7}' +
        '.sg-msg.err{background:#fef2f2;border-color:#fecaca;color:#991b1b}' +
        'html.dark .sg-msg.err{background:rgba(239,68,68,.1);border-color:#7f1d1d;color:#fca5a5}' +
        '.sg-msg.warn{background:#fffbeb;border-color:#fde68a;color:#92400e}' +
        'html.dark .sg-msg.warn{background:rgba(245,158,11,.1);border-color:#78350f;color:#fcd34d}' +
        '.sg-msg.info{background:#eff6ff;border-color:#bfdbfe;color:#1e40af}' +
        'html.dark .sg-msg.info{background:rgba(59,130,246,.1);border-color:#1e3a8a;color:#93c5fd}' +
        '.sg-provs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
        '.sg-prov{padding:10px 6px;border-radius:10px;border:1px solid #d1d5db;background:#fff;color:inherit;font-size:12px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;font-family:inherit}' +
        'html.dark .sg-prov{background:#0a0a0a;border-color:#333}' +
        '.sg-prov small{font-weight:500;font-size:10.5px;color:#6b7280}' +
        '.sg-prov.on{border:2px solid #3b82f6;background:#eff6ff;color:#1d4ed8}' +
        'html.dark .sg-prov.on{background:rgba(59,130,246,.12);color:#93c5fd}' +
        '.sg-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 13px;border-radius:10px;border:1px solid #e5e7eb;background:#fafafa;cursor:pointer}' +
        'html.dark .sg-toggle{border-color:#262626;background:#0f0f0f}' +
        '.sg-toggle b{font-size:13px;display:block}' +
        '.sg-toggle small{font-size:11.5px;color:#6b7280}' +
        '.sg-toggle input{width:18px;height:18px;accent-color:#2563eb;cursor:pointer}' +
        '.sg-spin{display:inline-block;width:12px;height:12px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:sgspin .7s linear infinite}' +
        '@keyframes sgspin{to{transform:rotate(360deg)}}' +
        '.sg-hidden{display:none!important}';

    // ---------- util ----------
    function $(id) { return document.getElementById(id); }
    function val(id) { var el = $(id); return el ? String(el.value || '').trim() : ''; }

    function authHeaders() {
        var h = { 'Content-Type': 'application/json' };
        // Antes de salvar, o token testado precisa ir explicitamente (o interceptor só lê o localStorage)
        if (state.gh.token) h['x-github-token'] = state.gh.token;
        if (state.gh.repo) h['x-github-repo'] = state.gh.repo;
        return h;
    }

    function post(url, body) {
        return fetch(url, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body || {}) })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; }); });
    }

    function msg(id, kind, html) {
        var el = $(id);
        if (!el) return;
        if (!html) { el.className = 'sg-hidden'; el.innerHTML = ''; return; }
        el.className = 'sg-msg ' + kind;
        el.innerHTML = html;
    }

    function setBusy(btnId, busy, label) {
        var b = $(btnId);
        if (!b) return;
        b.disabled = busy;
        if (busy) { b.dataset.old = b.innerHTML; b.innerHTML = '<span class="sg-spin"></span> ' + esc(label); }
        else if (b.dataset.old) { b.innerHTML = b.dataset.old; }
    }

    // ---------- passo 1: GitHub ----------
    function renderStep1() {
        var g = state.gh;
        return '' +
            '<div class="sg-field"><label for="sg-token">' + esc(t('tokenLabel')) + '</label>' +
            '<div class="sg-row"><input id="sg-token" type="password" autocomplete="new-password" spellcheck="false" placeholder="' + esc(t('tokenPh')) + '" style="flex:1">' +
            '<button type="button" id="sg-toggle-token" class="sg-btn sm" style="flex:0 0 auto">' + esc(t('show')) + '</button></div>' +
            '<div class="sg-help">' + t('tokenHelp') + '</div>' +
            (g.hasServerToken ? '<div class="sg-help" style="color:#2563eb">' + esc(t('serverToken')) + '</div>' : '') +
            '</div>' +
            '<div class="sg-field"><label for="sg-repo">' + esc(t('repoLabel')) + '</label>' +
            '<input id="sg-repo" type="text" autocomplete="new-password" spellcheck="false" placeholder="' + esc(t('repoPh')) + '"></div>' +
            '<div><button type="button" id="sg-test-gh" class="sg-btn"><i class="fa-solid fa-vial"></i> ' + esc(t('test')) + '</button></div>' +
            '<div id="sg-gh-result" class="sg-hidden"></div>';
    }

    function bindStep1() {
        $('sg-token').value = localStorage.getItem('github_token') || '';
        $('sg-repo').value = localStorage.getItem('github_repo') || state.gh.defaultRepo || '';
        if (state.gh.tested && state.gh.key === ghKey()) {
            msg('sg-gh-result', 'ok', '<i class="fa-solid fa-circle-check"></i> ' + esc(state.gh.okText || ''));
        }
        $('sg-toggle-token').onclick = function () {
            var el = $('sg-token'); var show = el.type === 'password';
            el.type = show ? 'text' : 'password';
            this.textContent = show ? t('hide') : t('show');
        };
        var invalidate = function () {
            if (state.gh.tested && state.gh.key !== ghKey()) { state.gh.tested = false; msg('sg-gh-result', '', ''); updateFooter(); }
        };
        $('sg-token').oninput = invalidate;
        $('sg-repo').oninput = invalidate;
        $('sg-test-gh').onclick = testGitHub;
    }

    function ghKey() { return val('sg-token') + '|' + val('sg-repo'); }

    function testGitHub() {
        var token = val('sg-token'), repo = val('sg-repo');
        if (!token && !state.gh.hasServerToken) { msg('sg-gh-result', 'err', esc(t('needToken'))); return; }
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { msg('sg-gh-result', 'err', esc(t('needRepo'))); return; }
        msg('sg-gh-result', '', '');
        setBusy('sg-test-gh', true, t('testing'));
        // o token ainda não está salvo: o teste manda no corpo
        post('/api/github/test', { token: token, repository: repo }).then(function (j) {
            setBusy('sg-test-gh', false);
            if (j && j.success) {
                var scopes = j.scopes;
                var html = '<i class="fa-solid fa-circle-check"></i> ' + esc(t('ghOk', { user: j.user, repo: j.repository }));
                state.gh.tested = true; state.gh.key = ghKey(); state.gh.token = token; state.gh.repo = repo;
                state.gh.okText = t('ghOk', { user: j.user, repo: j.repository });
                $('sg-gh-result').className = 'sg-msg ok'; $('sg-gh-result').innerHTML = html;
                var extra = '';
                if (Array.isArray(scopes)) {
                    if (scopes.indexOf('project') === -1 && scopes.indexOf('read:project') === -1) extra = t('ghNoProject');
                } else if (token) {
                    extra = t('ghFine');
                }
                if (extra) $('sg-gh-result').innerHTML += '<div style="margin-top:6px;opacity:.9">' + extra + '</div>';
            } else {
                state.gh.tested = false;
                msg('sg-gh-result', 'err', '<i class="fa-solid fa-circle-xmark"></i> ' + esc(t('ghFail', { err: (j && (j.error || j.message)) || 'erro' })));
            }
            updateFooter();
        }).catch(function (e) {
            setBusy('sg-test-gh', false);
            msg('sg-gh-result', 'err', esc(t('ghFail', { err: e.message })));
        });
    }

    // ---------- passo 2: IA ----------
    function renderStep2() {
        var a = state.ai;
        var provBtns = Object.keys(PROVIDERS).map(function (k) {
            var p = PROVIDERS[k];
            return '<button type="button" class="sg-prov' + (a.provider === k ? ' on' : '') + '" data-prov="' + k + '"><i class="' + p.icon + '"></i>' + esc(p.label) + '<small>' + esc(p.sub) + '</small></button>';
        }).join('');
        return '' +
            '<label class="sg-toggle"><span><b>' + esc(t('aiToggle')) + '</b><small>' + esc(t('aiToggleSub')) + '</small></span><input type="checkbox" id="sg-ai-on"' + (a.enabled ? ' checked' : '') + '></label>' +
            '<div id="sg-ai-wrap" class="' + (a.enabled ? '' : 'sg-hidden') + '" style="display:flex;flex-direction:column;gap:14px">' +
            '<div class="sg-field"><label>' + esc(t('provider')) + '</label><div class="sg-provs">' + provBtns + '</div></div>' +
            '<div id="sg-ai-fields"></div>' +
            '<div><button type="button" id="sg-test-ai" class="sg-btn"><i class="fa-solid fa-vial"></i> ' + esc(t('test')) + '</button></div>' +
            '<div id="sg-ai-result" class="sg-hidden"></div>' +
            '</div>' +
            '<div id="sg-ai-off" class="' + (a.enabled ? 'sg-hidden' : 'sg-msg info') + '">' + esc(t('aiOffInfo')) + '</div>';
    }

    var saved = {};   // valores digitados por provedor (para não perder ao alternar)

    function fieldsHtml(p) {
        var s = saved[p] || {};
        var model = '<div class="sg-field"><label for="sg-model">' + esc(t('model')) + '</label><div class="sg-row">' +
            '<input id="sg-model" list="sg-models" autocomplete="new-password" spellcheck="false" style="flex:1" value="' + esc(s.model || PROVIDERS[p].model) + '">' +
            '<button type="button" id="sg-list-models" class="sg-btn sm" style="flex:0 0 auto">' + esc(t('listModels')) + '</button></div>' +
            '<datalist id="sg-models">' + PROVIDERS[p].models.map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist>' +
            '<div id="sg-models-msg" class="sg-help"></div></div>';
        if (p === 'gemini') {
            return '<div class="sg-field"><label for="sg-key">' + esc(t('apiKey')) + '</label><input id="sg-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="AIza..." value="' + esc(s.apiKey || '') + '">' +
                '<div class="sg-help"><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey</a></div></div>' + model;
        }
        if (p === 'opencode') {
            return '<div class="sg-field"><label for="sg-url">' + esc(t('baseUrl')) + '</label><input id="sg-url" type="text" autocomplete="new-password" spellcheck="false" value="' + esc(s.baseUrl || 'https://api.openai.com/v1') + '"></div>' +
                '<div class="sg-field"><label for="sg-key">' + esc(t('apiKey')) + '</label><input id="sg-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="sk-..." value="' + esc(s.apiKey || '') + '"></div>' + model;
        }
        var at = s.authType || 'none';
        return '<div class="sg-field"><label for="sg-url">' + esc(t('ollamaUrl')) + '</label><input id="sg-url" type="text" autocomplete="new-password" spellcheck="false" placeholder="https://..." value="' + esc(s.url || '') + '"></div>' +
            '<div class="sg-field"><label for="sg-auth">' + esc(t('auth')) + '</label><select id="sg-auth">' +
            '<option value="none"' + (at === 'none' ? ' selected' : '') + '>' + esc(t('authNone')) + '</option>' +
            '<option value="bearer"' + (at === 'bearer' ? ' selected' : '') + '>' + esc(t('authBearer')) + '</option>' +
            '<option value="basic"' + (at === 'basic' ? ' selected' : '') + '>' + esc(t('authBasic')) + '</option></select></div>' +
            '<div id="sg-auth-bearer" class="sg-field ' + (at === 'bearer' ? '' : 'sg-hidden') + '"><label for="sg-key">' + esc(t('apiKey')) + '</label><input id="sg-key" type="password" autocomplete="new-password" value="' + esc(s.apiKey || '') + '"></div>' +
            '<div id="sg-auth-basic" class="sg-row ' + (at === 'basic' ? '' : 'sg-hidden') + '"><div class="sg-field"><label for="sg-user">' + esc(t('user')) + '</label><input id="sg-user" type="text" autocomplete="new-password" value="' + esc(s.user || '') + '"></div>' +
            '<div class="sg-field"><label for="sg-pass">' + esc(t('password')) + '</label><input id="sg-pass" type="password" autocomplete="new-password" value="' + esc(s.password || '') + '"></div></div>' + model;
    }

    function collectFields() {
        var p = state.ai.provider, s = saved[p] = saved[p] || {};
        if ($('sg-model')) s.model = val('sg-model');
        if ($('sg-key')) s.apiKey = val('sg-key');
        if ($('sg-url')) { if (p === 'opencode') s.baseUrl = val('sg-url'); else s.url = val('sg-url'); }
        if ($('sg-auth')) s.authType = val('sg-auth');
        if ($('sg-user')) s.user = val('sg-user');
        if ($('sg-pass')) s.password = val('sg-pass');
    }

    function buildAIConfig() {
        collectFields();
        var p = state.ai.provider, s = saved[p] || {};
        var cfg = { enabled: state.ai.enabled, provider: p };
        if (p === 'gemini') cfg.gemini = { apiKey: s.apiKey || '', model: s.model || PROVIDERS.gemini.model };
        if (p === 'opencode') cfg.opencode = { baseUrl: s.baseUrl || 'https://api.openai.com/v1', apiKey: s.apiKey || '', model: s.model || PROVIDERS.opencode.model };
        if (p === 'ollama') {
            var at = s.authType || 'none';
            cfg.ollama = { url: s.url || '', clientName: 'github-organizer', model: s.model || PROVIDERS.ollama.model, authType: at,
                user: at === 'basic' ? (s.user || '') : '', password: at === 'basic' ? (s.password || '') : '', apiKey: at === 'bearer' ? (s.apiKey || '') : '' };
        }
        return cfg;
    }

    function validateAI(cfg) {
        var p = cfg.provider;
        if (p === 'gemini') { if (!cfg.gemini.apiKey) return t('needKey'); if (!cfg.gemini.model) return t('needModel'); }
        if (p === 'opencode') { if (!cfg.opencode.apiKey) return t('needKey'); if (!cfg.opencode.baseUrl) return t('needUrl'); if (!cfg.opencode.model) return t('needModel'); }
        if (p === 'ollama') { if (!cfg.ollama.url) return t('needUrl'); if (!cfg.ollama.model) return t('needModel'); }
        return '';
    }

    function aiKey() { return JSON.stringify(buildAIConfig()); }

    function mountFields() {
        $('sg-ai-fields').innerHTML = fieldsHtml(state.ai.provider);
        var invalidate = function () {
            if (state.ai.tested && state.ai.key !== aiKey()) { state.ai.tested = false; msg('sg-ai-result', '', ''); updateFooter(); }
        };
        ['sg-key', 'sg-url', 'sg-model', 'sg-user', 'sg-pass'].forEach(function (id) { if ($(id)) $(id).oninput = invalidate; });
        if ($('sg-auth')) $('sg-auth').onchange = function () {
            $('sg-auth-bearer').className = 'sg-field ' + (this.value === 'bearer' ? '' : 'sg-hidden');
            $('sg-auth-basic').className = 'sg-row ' + (this.value === 'basic' ? '' : 'sg-hidden');
            invalidate();
        };
        $('sg-list-models').onclick = listModels;
    }

    function bindStep2() {
        mountFields();
        $('sg-ai-on').onchange = function () {
            state.ai.enabled = this.checked;
            $('sg-ai-wrap').className = this.checked ? '' : 'sg-hidden';
            $('sg-ai-wrap').style.display = this.checked ? 'flex' : '';
            $('sg-ai-off').className = this.checked ? 'sg-hidden' : 'sg-msg info';
            updateFooter();
        };
        Array.prototype.forEach.call(document.querySelectorAll('.sg-prov'), function (b) {
            b.onclick = function () {
                collectFields();
                state.ai.provider = b.getAttribute('data-prov');
                state.ai.tested = false;
                Array.prototype.forEach.call(document.querySelectorAll('.sg-prov'), function (x) { x.className = 'sg-prov' + (x === b ? ' on' : ''); });
                msg('sg-ai-result', '', '');
                mountFields();
                updateFooter();
            };
        });
        $('sg-test-ai').onclick = testAI;
        if (state.ai.tested && state.ai.key === aiKey()) msg('sg-ai-result', 'ok', '<i class="fa-solid fa-circle-check"></i> ' + esc(state.ai.okText || ''));
    }

    function listModels() {
        var cfg = buildAIConfig();
        var err = validateAI(cfg);
        $('sg-models-msg').textContent = '';
        if (cfg.provider === 'gemini' && !cfg.gemini.apiKey) { $('sg-models-msg').textContent = t('needKey'); return; }
        if (err && !/modelo|model/i.test(err)) { $('sg-models-msg').textContent = err; return; }
        setBusy('sg-list-models', true, '...');
        post('/api/ai/models', cfg).then(function (j) {
            setBusy('sg-list-models', false);
            if (j && j.success && Array.isArray(j.models)) {
                $('sg-models').innerHTML = j.models.map(function (m) { return '<option value="' + esc(m.id) + '">'; }).join('');
                $('sg-models-msg').textContent = t('modelsLoaded', { n: j.models.length });
            } else {
                $('sg-models-msg').textContent = t('modelsFail', { err: (j && (j.error || j.message)) || 'erro' });
            }
        }).catch(function (e) { setBusy('sg-list-models', false); $('sg-models-msg').textContent = t('modelsFail', { err: e.message }); });
    }

    function testAI() {
        var cfg = buildAIConfig();
        var err = validateAI(cfg);
        if (err) { msg('sg-ai-result', 'err', esc(err)); return; }
        msg('sg-ai-result', '', '');
        setBusy('sg-test-ai', true, t('testing'));
        post('/api/ai/test', cfg).then(function (j) {
            setBusy('sg-test-ai', false);
            if (j && (j.success || j.ok)) {
                state.ai.tested = true; state.ai.key = aiKey();
                state.ai.okText = t('aiOk', { provider: j.providerInfo || j.provider || cfg.provider, ms: j.latencyMs || 0 });
                msg('sg-ai-result', 'ok', '<i class="fa-solid fa-circle-check"></i> ' + esc(state.ai.okText));
            } else {
                state.ai.tested = false;
                msg('sg-ai-result', 'err', '<i class="fa-solid fa-circle-xmark"></i> ' + esc(t('aiFail', { err: (j && (j.error || j.message)) || 'erro' })));
            }
            updateFooter();
        }).catch(function (e) {
            setBusy('sg-test-ai', false);
            msg('sg-ai-result', 'err', esc(t('aiFail', { err: e.message })));
        });
    }

    // ---------- estrutura / navegação ----------
    function pill(n, label) {
        var cls = 'sg-pill' + (state.step === n ? ' on' : (state.step > n ? ' done' : ''));
        var mark = state.step > n ? '<i class="fa-solid fa-check" style="font-size:10px"></i>' : n;
        return '<div class="' + cls + '"><span class="sg-num"><b>' + mark + '</b></span>' + esc(label) + '</div>';
    }

    function render() {
        root.innerHTML = '' +
            '<div class="sg-card" role="dialog" aria-modal="true" aria-labelledby="sg-title">' +
            '<div class="sg-head"><h2 id="sg-title"><i class="fa-solid fa-rocket" style="color:#2563eb;margin-right:6px"></i>' + esc(t('title')) + '</h2>' +
            '<p>' + esc(t('sub')) + '</p>' +
            '<div class="sg-steps">' + pill(1, t('s1')) + pill(2, t('s2')) + '</div></div>' +
            '<div class="sg-body">' + (state.step === 1 ? renderStep1() : renderStep2()) + '</div>' +
            '<div class="sg-foot"><div id="sg-foot-left"></div><div id="sg-foot-right" style="display:flex;gap:8px;align-items:center"></div></div>' +
            '</div>';
        if (state.step === 1) bindStep1(); else bindStep2();
        updateFooter();
    }

    function updateFooter() {
        var left = $('sg-foot-left'), right = $('sg-foot-right');
        if (!left || !right) return;
        if (state.step === 1) {
            left.innerHTML = '<span class="sg-help" style="margin:0">' + esc(t('step', { n: 1 })) + (state.gh.tested ? '' : ' · ' + esc(t('needTest'))) + '</span>';
            right.innerHTML = '<button type="button" id="sg-next" class="sg-btn primary"' + (state.gh.tested ? '' : ' disabled') + '>' + esc(t('next')) + ' <i class="fa-solid fa-arrow-right"></i></button>';
            $('sg-next').onclick = function () { if (state.gh.tested) { state.step = 2; render(); } };
        } else {
            var ready = !state.ai.enabled || state.ai.tested;
            left.innerHTML = '<button type="button" id="sg-back" class="sg-btn ghost"><i class="fa-solid fa-arrow-left"></i> ' + esc(t('back')) + '</button>';
            right.innerHTML =
                (state.ai.enabled ? '<button type="button" id="sg-noai" class="sg-btn ghost" title="' + esc(t('noAIHint')) + '">' + esc(t('noAI')) + '</button>' : '') +
                '<button type="button" id="sg-finish" class="sg-btn primary"' + (ready ? '' : ' disabled') + '>' + esc(t('finish')) + '</button>';
            $('sg-back').onclick = function () { collectFields(); state.step = 1; render(); };
            if ($('sg-noai')) $('sg-noai').onclick = function () { state.ai.enabled = false; render(); };
            $('sg-finish').onclick = finish;
        }
    }

    function finish() {
        var ready = !state.ai.enabled || state.ai.tested;
        if (!state.gh.tested || !ready || state.busy) return;
        state.busy = true;
        setBusy('sg-finish', true, t('finishing'));
        try {
            var cfg = buildAIConfig();   // sem prompts: o servidor usa os padrões automáticos
            if (state.gh.token) localStorage.setItem('github_token', state.gh.token); else localStorage.removeItem('github_token');
            localStorage.setItem('github_repo', state.gh.repo);
            localStorage.setItem('ai_config', JSON.stringify(cfg));
            localStorage.setItem(FLAG, '1');
        } catch (e) {
            state.busy = false; setBusy('sg-finish', false);
            alert(t('savingErr', { err: e.message }));
            return;
        }
        // Melhor esforço: em execução local também grava no servidor (em produção o navegador é a fonte)
        fetch('/api/ai/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(JSON.parse(localStorage.getItem('ai_config'))) })
            .catch(function () {})
            .then(function () { window.location.reload(); });
    }

    // ---------- abertura ----------
    function lockEvents(e) {
        if (!root) return;
        if (e.type === 'keydown' && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); }
    }

    function open() {
        if (root) return;
        var style = document.createElement('style');
        style.id = 'sg-style';
        style.textContent = CSS;
        document.head.appendChild(style);
        root = document.createElement('div');
        root.id = 'sg-overlay';
        document.body.appendChild(root);
        document.documentElement.style.overflow = 'hidden';
        document.addEventListener('keydown', lockEvents, true);

        // Estado inicial: valores já salvos + detecção de token configurado no servidor (execução local)
        try {
            var prev = JSON.parse(localStorage.getItem('ai_config') || 'null');
            if (prev && prev.provider && PROVIDERS[prev.provider]) {
                state.ai.provider = prev.provider;
                state.ai.enabled = prev.enabled !== false;
                saved.gemini = prev.gemini ? { apiKey: prev.gemini.apiKey, model: prev.gemini.model } : saved.gemini;
                saved.opencode = prev.opencode ? { apiKey: prev.opencode.apiKey, baseUrl: prev.opencode.baseUrl, model: prev.opencode.model } : saved.opencode;
                saved.ollama = prev.ollama ? { url: prev.ollama.url, model: prev.ollama.model, authType: prev.ollama.authType === 'basic' || prev.ollama.authType === 'bearer' ? prev.ollama.authType : 'none', user: prev.ollama.user, password: prev.ollama.password, apiKey: prev.ollama.apiKey } : saved.ollama;
            }
        } catch (e) { /* ignora */ }
        state.gh.token = ''; state.gh.repo = '';
        render();
        fetch('/api/github/config').then(function (r) { return r.json(); }).then(function (c) {
            if (c && c.repository) state.gh.defaultRepo = c.repository;
            if (c && c.configured && c.source && c.source !== 'client_header') state.gh.hasServerToken = true;
            if (state.step === 1 && root) {
                var curToken = $('sg-token') ? $('sg-token').value : '', curRepo = $('sg-repo') ? $('sg-repo').value : '';
                render();
                if (curToken) $('sg-token').value = curToken;
                if (curRepo) $('sg-repo').value = curRepo;
            }
        }).catch(function () {});
    }

    function needsSetup() {
        try { return localStorage.getItem(FLAG) !== '1'; } catch (e) { return false; }
    }

    window.SetupGate = { open: open, needsSetup: needsSetup };

    function boot() {
        if (needsSetup()) open();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();

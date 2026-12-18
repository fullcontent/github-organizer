// Utilitários compartilhados pelas telas Board e Issue (estilo portal de feedback).
// Depende de /js/i18n.js (window.I18N) carregado antes.
(function () {
    const PRIORITIES = {
        none: { key: 'none', icon: 'fa-regular fa-circle', color: 'text-gray-400', i18n: 'priority.none' },
        p0: { key: 'p0', label: 'priority:p0-critical', icon: 'fa-solid fa-circle-exclamation', color: 'text-red-500', i18n: 'priority.p0' },
        p1: { key: 'p1', label: 'priority:p1-high', icon: 'fa-solid fa-circle-arrow-up', color: 'text-orange-500', i18n: 'priority.p1' },
        p2: { key: 'p2', label: 'priority:p2-medium', icon: 'fa-solid fa-circle-half-stroke', color: 'text-yellow-500', i18n: 'priority.p2' },
        p3: { key: 'p3', label: 'priority:p3-low', icon: 'fa-solid fa-circle-arrow-down', color: 'text-green-500', i18n: 'priority.p3' }
    };

    const App = {
        PRIORITIES,

        initTheme() {
            const saved = localStorage.getItem('theme');
            const isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
            document.documentElement.classList.toggle('dark', isDark);
            const icon = document.getElementById('theme-icon');
            if (icon) icon.className = isDark ? 'fa-solid fa-sun text-yellow-400' : 'fa-solid fa-moon text-yellow-200';
        },

        toggleDarkMode() {
            const isDark = document.documentElement.classList.toggle('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            const icon = document.getElementById('theme-icon');
            if (icon) icon.className = isDark ? 'fa-solid fa-sun text-yellow-400' : 'fa-solid fa-moon text-yellow-200';
        },

        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text == null ? '' : String(text);
            return div.innerHTML;
        },

        labelName(l) { return typeof l === 'string' ? l : (l && l.name) || ''; },

        // Prioridade (label "priority:*") -> chave p0..p3 | none
        priorityOf(labels) {
            const names = (labels || []).map(App.labelName);
            const found = Object.values(PRIORITIES).find(p => p.label && names.includes(p.label));
            return found ? found.key : 'none';
        },

        // Tipo (label "type:*") -> { raw, slug } | null
        typeOf(labels) {
            const raw = (labels || []).map(App.labelName).find(n => n.startsWith('type:'));
            return raw ? { raw, slug: raw.replace('type:', '') } : null;
        },

        locale() { return I18N.lang === 'pt' ? 'pt-BR' : 'en-US'; },

        // "há 3 dias" / "3 days ago"
        timeAgo(iso) {
            if (!iso) return '';
            const diff = (Date.now() - new Date(iso).getTime()) / 1000;
            const rtf = new Intl.RelativeTimeFormat(App.locale(), { numeric: 'auto' });
            const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
            for (const [unit, secs] of units) {
                if (diff >= secs) return rtf.format(-Math.floor(diff / secs), unit);
            }
            return rtf.format(0, 'second');
        },

        formatDate(iso, withTime = false) {
            if (!iso) return '';
            // Datas sem hora (YYYY-MM-DD, vindas do GitHub Projects) são locais: evita aparecer 1 dia antes no fuso do Brasil
            if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) iso = iso + 'T12:00:00';
            const opts = withTime
                ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
                : { day: '2-digit', month: 'short', year: 'numeric' };
            return new Date(iso).toLocaleString(App.locale(), opts);
        },

        initials(login) {
            return String(login || '?').slice(0, 2).toUpperCase();
        },

        avatarHtml(user, size = 24) {
            const login = (user && user.login) || '?';
            const px = `width:${size}px;height:${size}px;`;
            if (user && user.avatar_url) {
                return `<img src="${App.escapeHtml(user.avatar_url)}&s=${size * 2}" alt="" class="rounded-full flex-shrink-0 object-cover" style="${px}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'avatar-fallback',textContent:'${App.initials(login)}',style:'${px}'}))">`;
            }
            return `<span class="avatar-fallback" style="${px}">${App.initials(login)}</span>`;
        },

        // Markdown "lite" seguro: escapa tudo primeiro e só então aplica formatação básica.
        renderMarkdown(src) {
            if (!src) return '';
            const esc = App.escapeHtml;
            const blocks = [];
            let text = String(src).replace(/\r\n/g, '\n');

            // blocos de código ```...```
            text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => {
                blocks.push(`<pre><code>${esc(code.replace(/\n$/, ''))}</code></pre>`);
                return `\u0000B${blocks.length - 1}\u0000`;
            });

            const inline = (s) => {
                s = esc(s);
                s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
                s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
                s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
                s = s.replace(/!?\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
                s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
                return s;
            };

            const out = [];
            let list = null;
            const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };

            text.split('\n').forEach(line => {
                const raw = line.trimEnd();
                const blockMatch = raw.match(/^\u0000B(\d+)\u0000$/);
                if (blockMatch) { closeList(); out.push(blocks[Number(blockMatch[1])]); return; }
                if (!raw.trim()) { closeList(); return; }

                const h = raw.match(/^(#{1,4})\s+(.*)$/);
                if (h) { closeList(); const n = Math.min(h[1].length + 1, 5); out.push(`<h${n}>${inline(h[2])}</h${n}>`); return; }

                const ul = raw.match(/^\s*[-*]\s+(\[[ xX]\]\s+)?(.*)$/);
                if (ul) {
                    if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul'; }
                    const box = ul[1] ? `<input type="checkbox" disabled ${/x/i.test(ul[1]) ? 'checked' : ''}> ` : '';
                    out.push(`<li>${box}${inline(ul[2])}</li>`);
                    return;
                }
                const ol = raw.match(/^\s*\d+[.)]\s+(.*)$/);
                if (ol) {
                    if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol'; }
                    out.push(`<li>${inline(ol[1])}</li>`);
                    return;
                }
                const quote = raw.match(/^>\s?(.*)$/);
                if (quote) { closeList(); out.push(`<blockquote>${inline(quote[1])}</blockquote>`); return; }

                closeList();
                out.push(`<p>${inline(raw)}</p>`);
            });
            closeList();
            return out.join('');
        },

        // ---------- Labels (todas), status e dependências ----------
        safeColor(c) { return /^[0-9a-fA-F]{6}$/.test(c || '') ? c : '94a3b8'; },

        // Nome exibido: tradução (data/label_translations.json) quando existir
        displayLabel(name, trans) {
            const t = trans && trans[name];
            return t && t.name ? t.name : name;
        },

        labelChipHtml(label, trans) {
            const name = App.labelName(label);
            const color = App.safeColor(label && label.color);
            return `<span class="chip" title="${App.escapeHtml(name)}"><span class="w-2 h-2 rounded-full flex-shrink-0" style="background:#${color}"></span>${App.escapeHtml(App.displayLabel(name, trans))}</span>`;
        },

        // Ícone/cor conforme o texto do status (Em progresso, Parada, Concluído...)
        statusStyle(text) {
            const t = String(text || '').toLowerCase();
            if (/conclu|done|feito|finaliz|complet|closed|entregue/.test(t)) return { icon: 'fa-solid fa-circle-check', color: 'text-green-500' };
            if (/parad|bloque|block|hold|pausa|paus|stopp|imped|cancel/.test(t)) return { icon: 'fa-solid fa-circle-pause', color: 'text-red-500' };
            if (/wait|espera|aguard/.test(t)) return { icon: 'fa-solid fa-circle-pause', color: 'text-amber-500' };
            if (/progress|andamento|doing|desenvolv|working|execu/.test(t)) return { icon: 'fa-solid fa-circle-notch', color: 'text-blue-500' };
            if (/review|revis|staging|homolog|test|valida|qa/.test(t)) return { icon: 'fa-solid fa-circle-dot', color: 'text-purple-500' };
            if (/ready|pronto|todo|a fazer|next/.test(t)) return { icon: 'fa-regular fa-circle-dot', color: 'text-cyan-500' };
            return { icon: 'fa-regular fa-circle', color: 'text-gray-400' };
        },

        // Status do projeto (GitHub Projects) ou, na falta dele, a label "status:*"
        statusOf(meta, labels, trans) {
            const proj = meta && (meta.projects || []).find(p => p.status);
            if (proj) return { text: proj.status, source: 'project', project: proj.title };
            const lab = (labels || []).map(App.labelName).find(n => n.startsWith('status:'));
            if (lab) return { text: App.displayLabel(lab, trans).replace(/^status:/, ''), source: 'label' };
            return null;
        },

        statusHtml(st) {
            if (!st) return '';
            const sty = App.statusStyle(st.text);
            const tip = st.source === 'project' ? `Projeto: ${st.project}` : 'Label de status';
            return `<span class="inline-flex items-center gap-1.5 text-xs font-semibold" title="${App.escapeHtml(tip)}"><i class="${sty.icon} ${sty.color} text-[11px]"></i>${App.escapeHtml(st.text)}</span>`;
        },

        // "#12 #14 +2" (fechadas ficam riscadas)
        _numList(items, max = 3) {
            const shown = items.slice(0, max).map(i => `<span class="${i.state === 'CLOSED' ? 'line-through opacity-60' : ''}">#${i.number}</span>`).join(' ');
            return shown + (items.length > max ? ` +${items.length - max}` : '');
        },

        // Selos de dependência para a linha/cartão: bloqueada por / bloqueando
        depBadgesHtml(meta, texts) {
            if (!meta) return '';
            let html = '';
            const by = meta.blockedBy || [], blk = meta.blocking || [];
            if (by.length) {
                const open = by.some(i => i.state === 'OPEN');
                const tip = by.map(i => `#${i.number} ${i.title}`).join('\n');
                html += `<span class="chip ${open ? 'dep-blocked' : ''}" title="${App.escapeHtml(tip)}"><i class="fa-solid fa-ban text-[10px]"></i>${App.escapeHtml(texts.blockedBy)} ${App._numList(by)}</span>`;
            }
            if (blk.length) {
                const tip = blk.map(i => `#${i.number} ${i.title}`).join('\n');
                html += `<span class="chip" title="${App.escapeHtml(tip)}"><i class="fa-solid fa-arrow-right-to-bracket text-[10px]"></i>${App.escapeHtml(texts.blocking)} ${App._numList(blk)}</span>`;
            }
            return html;
        },

        async copyLink(btn) {
            try {
                await navigator.clipboard.writeText(location.href);
                if (btn) {
                    const icon = btn.querySelector('i');
                    const prev = icon ? icon.className : '';
                    if (icon) icon.className = 'fa-solid fa-check text-emerald-500';
                    setTimeout(() => { if (icon) icon.className = prev; }, 1500);
                }
            } catch (e) { /* sem permissão de clipboard: ignora */ }
        }
    };

    window.App = App;
})();

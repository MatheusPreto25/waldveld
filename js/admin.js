(function () {
  const STORAGE_KEY = 'waldveld_skills_tree_v2';
  const SESSION_KEY = 'waldveld_admin_logged';
  const CREDS_KEY = 'waldveld_admin_creds_v1';

  function getCreds() {
    try {
      const saved = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null');
      if (saved && saved.user && saved.pass) return saved;
    } catch (e) {}
    if (window.WALDVELD_AUTH && window.WALDVELD_AUTH.user && window.WALDVELD_AUTH.pass) {
      return { user: window.WALDVELD_AUTH.user, pass: window.WALDVELD_AUTH.pass };
    }
    return { user: 'matheus', pass: 'waldveld2026' };
  }

  function slugify(str) {
    return (str || 'item')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';
  }

  function cloneTree(data) {
    return JSON.parse(JSON.stringify(data || []));
  }

  function loadTree() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return cloneTree(window.WALDVELD_SKILLS_DEFAULT || []);
  }

  function flatten(nodes, depth = 1, parent = null, ancestry = [], list = []) {
    nodes.forEach((node, idx) => {
      const path = ancestry.concat([node]);
      list.push({ node, depth, parent, siblings: nodes, index: idx, ancestry: path });
      if (node.children && node.children.length) {
        flatten(node.children, depth + 1, node, path, list);
      }
    });
    return list;
  }

  function applyColorCascade(node, color) {
    node.color = color;
    if (node.children) node.children.forEach(ch => applyColorCascade(ch, color));
  }

  function buildSkillPageHtml(node, entry) {
    const ancestry = entry ? entry.ancestry : [node];
    const depth = entry ? entry.depth : 1;
    const bcLinks = ancestry.slice(0, -1).map(anc => `<span>/</span><a href="${anc.id}.html">${anc.title}</a>`).join('');
    const level = depth === 1 ? 'Área principal · 1º nível' : `${depth}º nível · Competência`;
    const lead = node.lead || `Atuação técnica, arquitetura e boas práticas em ${node.title}.`;
    const rawCards = (node.cardsText || 'Fundamentos e Arquitetura|Estruturação técnica e critérios de decisão.\nOperação e Prática|Execução auditável, métricas e melhoria contínua.').split('\n').filter(Boolean);
    const cardsHtml = rawCards.map(line => {
      const parts = line.split('|');
      return `<li class="content-item"><h4>${(parts[0] || '').trim()}</h4><p>${(parts[1] || '').trim()}</p></li>`;
    }).join('\n');

    const childrenHtml = (node.children && node.children.length)
      ? `<div style="margin-top:36px;">
          <span class="kicker">Ramificações conectadas</span>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:400;text-transform:uppercase;color:#0E0F0D;margin-bottom:14px;">Sub-ramos de ${node.title}</h3>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            ${node.children.map(ch => `<a class="skill-back-pill" href="${ch.id}.html"><span class="area-dot" style="background:${ch.color || node.color};"></span><span>${ch.title} &rarr;</span></a>`).join('')}
          </div>
        </div>`
      : '';

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${node.title} — Waldveld</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body id="topo">
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="../index.html" aria-label="Waldveld, página inicial">
        <span data-wd-logo data-prefix="../" data-size="52">
          <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" stroke="#DFA462" stroke-width="1.6" fill="none"/><path d="M19 23 L25.5 41 L32 26 L38.5 41 L45 23" stroke="#DFA462" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
        </span>
        <span style="font-family:'Cormorant Garamond', serif; font-weight:400; font-size:17px; letter-spacing:0.26em; color:var(--text-light);">WALDVELD</span>
      </a>
      <nav class="site-nav"><a class="nav-link" href="../index.html#habilidades">&larr; Mapa de habilidades</a></nav>
      <a class="nav-cta" href="../index.html#contato">Falar comigo</a>
    </div>
  </header>
  <main>
    <section class="skill-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="../index.html">Início</a><span>/</span><a href="../index.html#habilidades">Mapa</a>${bcLinks}<span>/</span><span>${node.title}</span></nav>
        <span class="skill-badge"><span class="area-dot" style="background:${node.color};"></span><span>${level}</span></span>
        <h1 class="skill-hero-title">${node.title}</h1>
        <p class="skill-hero-lead">${lead}</p>
      </div>
    </section>
    <section class="skill-body">
      <div class="container">
        <span class="kicker">Escopo técnico</span>
        <h2 class="section-title">Frentes de atuação em ${node.title}</h2>
        <ul class="content-items">${cardsHtml}</ul>
        ${childrenHtml}
        <div style="margin-top:32px;"><a class="skill-back-pill" href="../index.html#habilidades">&larr; Voltar ao mapa radial</a></div>
      </div>
    </section>
  </main>
  <footer class="site-footer"><div class="container"><div class="footer-bottom"><span>&copy; 2026 Matheus H.P. Alves &middot; Waldveld</span><span>${node.title}</span></div></div></footer>
  <script src="../js/logo.js"></script>
</body>
</html>`;
  }

  function renderQuickBranches(treeData) {
    const host = document.getElementById('quick-branches');
    if (!host) return;
    host.innerHTML = treeData.map(sector => {
      const descendants = [];
      (function walk(nodes) {
        (nodes || []).forEach(n => {
          descendants.push(n);
          walk(n.children);
        });
      })(sector.children);

      const pills = descendants.map(d =>
        `<a class="related-pill" href="${d.page || ('habilidades/' + d.id + '.html')}"><span class="area-dot" style="background:${d.color || sector.color};"></span>${d.title}</a>`
      ).join('');

      return `<div class="branch-card">
        <div class="branch-card-head">
          <h3 class="branch-card-title"><a href="${sector.page || ('habilidades/' + sector.id + '.html')}">${sector.title}</a></h3>
          <span class="area-dot" style="background:${sector.color};width:12px;height:12px;"></span>
        </div>
        <div class="related-bar">${pills || '<span class="muted">Área principal</span>'}</div>
      </div>`;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    let treeData = loadTree();
    let isLogged = sessionStorage.getItem(SESSION_KEY) === '1';
    let selectedId = treeData[0] ? treeData[0].id : null;

    const mountEl = document.getElementById('wd-tree-mount');
    const tabsEl = document.getElementById('wd-tabs');
    const countEl = document.getElementById('wd-node-count');
    const resetBtn = document.getElementById('wd-reset-btn');

    const adminBtns = document.querySelectorAll('[data-open-admin]');
    const loginModal = document.getElementById('wd-login-modal');
    const loginForm = document.getElementById('wd-login-form');
    const loginClose = document.getElementById('wd-login-close');
    const loginErr = document.getElementById('wd-login-error');
    const adminDock = document.getElementById('wd-admin-dock');

    const treeListEl = document.getElementById('adm-tree-list');
    const selBadgeEl = document.getElementById('adm-selected-badge');
    const openPageLink = document.getElementById('adm-open-page');
    const titleInput = document.getElementById('adm-title');
    const shortInput = document.getElementById('adm-short');
    const subInput = document.getElementById('adm-sub');
    const iconSelect = document.getElementById('adm-icon');
    const colorInput = document.getElementById('adm-color');
    const cascadeCheck = document.getElementById('adm-cascade-color');
    const leadInput = document.getElementById('adm-lead');
    const cardsInput = document.getElementById('adm-cards');
    const statusEl = document.getElementById('adm-status');

    function saveAndRefresh(msg) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(treeData));
      refreshAll();
      if (msg && statusEl) statusEl.textContent = msg;
    }

    function addChildToEntry(entry) {
      const newTitle = 'Novo Sub-ramo';
      const newId = slugify(newTitle) + '-' + String(Date.now()).slice(-4);
      entry.node.children = entry.node.children || [];
      entry.node.children.push({
        id: newId,
        title: newTitle,
        shortTitle: 'Sub-ramo',
        subtitle: entry.node.title,
        color: entry.node.color,
        icon: 'layers',
        page: 'habilidades/' + newId + '.html',
        lead: `Especialização e tópicos associados a ${entry.node.title}.`,
        cardsText: 'Fundamentos|Principais conceitos e critérios técnicos.\nAplicação Prática|Casos de uso, protocolos e métricas.'
      });
      selectedId = newId;
      saveAndRefresh(`Sub-ramo adicionado dentro de "${entry.node.title}" (nível ${entry.depth + 1}).`);
    }

    function refreshAll() {
      const flat = flatten(treeData);
      if (!flat.some(x => x.node.id === selectedId) && flat[0]) {
        selectedId = flat[0].node.id;
      }

      window.renderWaldveldTree(mountEl, treeData, {
        tabsEl,
        countEl,
        resetBtn,
        selectedId: isLogged ? selectedId : null,
        onSelectNode: isLogged ? (node) => {
          selectedId = node.id;
          refreshAll();
          if (adminDock) adminDock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } : null
      });

      renderQuickBranches(treeData);
      adminBtns.forEach(b => b.classList.toggle('is-logged', isLogged));

      if (!adminDock) return;
      adminDock.classList.toggle('is-open', isLogged);
      if (!isLogged) return;

      treeListEl.innerHTML = flat.map(item => {
        const indent = (item.depth - 1) * 14;
        const prefix = item.depth > 1 ? '└─ ' : '';
        return `<div class="wd-tree-row ${item.node.id === selectedId ? 'is-selected' : ''}" data-id="${item.node.id}" style="margin-left:${indent}px;">
          <span style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
            <span class="area-dot" style="background:${item.node.color};"></span>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prefix}${item.node.title}</span>
          </span>
          <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
            <span style="font-size:10px;color:#5D5F58;">N${item.depth}</span>
            <button type="button" class="wd-btn wd-btn--ghost wd-btn--sm" data-quick-add="${item.node.id}" title="Adicionar sub-ramo paralelo em ${item.node.title}" style="padding:2px 7px;font-size:10px;">+ Sub</button>
          </span>
        </div>`;
      }).join('');

      treeListEl.querySelectorAll('.wd-tree-row').forEach(row => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('[data-quick-add]')) return;
          selectedId = row.dataset.id;
          refreshAll();
        });
      });

      treeListEl.querySelectorAll('[data-quick-add]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const targetEntry = flat.find(x => x.node.id === btn.dataset.quickAdd);
          if (targetEntry) addChildToEntry(targetEntry);
        });
      });

      const current = flat.find(x => x.node.id === selectedId);
      if (!current) return;

      selBadgeEl.textContent = `${current.node.title} (${current.depth}º nível)`;
      openPageLink.href = current.node.page || ('habilidades/' + current.node.id + '.html');
      titleInput.value = current.node.title || '';
      shortInput.value = current.node.shortTitle || '';
      subInput.value = current.node.subtitle || '';
      iconSelect.value = current.node.icon || 'layers';
      colorInput.value = current.node.color || '#2563EB';
      leadInput.value = current.node.lead || '';
      cardsInput.value = current.node.cardsText || 'Fundamentos e Arquitetura|Estruturação técnica e critérios de decisão.\nOperação e Prática|Execução auditável, métricas e melhoria contínua.';
    }

    adminBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (isLogged) {
          adminDock.classList.add('is-open');
          adminDock.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          loginErr.textContent = '';
          loginModal.classList.add('is-open');
          document.getElementById('adm-user').focus();
        }
      });
    });

    if (loginClose) loginClose.addEventListener('click', () => loginModal.classList.remove('is-open'));
    if (loginModal) loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal) loginModal.classList.remove('is-open');
    });

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('adm-user').value.trim();
        const p = document.getElementById('adm-pass').value;
        const creds = getCreds();
        if (u === creds.user && p === creds.pass) {
          isLogged = true;
          sessionStorage.setItem(SESSION_KEY, '1');
          loginModal.classList.remove('is-open');
          refreshAll();
          adminDock.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          loginErr.textContent = 'Usuário ou senha inválidos.';
        }
      });
    }

    document.getElementById('adm-logout')?.addEventListener('click', () => {
      isLogged = false;
      sessionStorage.removeItem(SESSION_KEY);
      refreshAll();
    });

    function updateSelectedNode(mutator) {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current) return;
      mutator(current.node, current);
      saveAndRefresh('Alteração salva em tempo real.');
    }

    titleInput?.addEventListener('input', () => updateSelectedNode((n) => {
      const prevSlug = slugify(n.title);
      n.title = titleInput.value;
      if (!n.id || n.id === prevSlug) {
        const nextSlug = slugify(n.title);
        n.id = nextSlug;
        n.page = 'habilidades/' + nextSlug + '.html';
        selectedId = nextSlug;
      }
    }));

    shortInput?.addEventListener('input', () => updateSelectedNode(n => { n.shortTitle = shortInput.value; }));
    subInput?.addEventListener('input', () => updateSelectedNode(n => { n.subtitle = subInput.value; }));
    iconSelect?.addEventListener('change', () => updateSelectedNode(n => { n.icon = iconSelect.value; }));
    leadInput?.addEventListener('input', () => updateSelectedNode(n => { n.lead = leadInput.value; }));
    cardsInput?.addEventListener('input', () => updateSelectedNode(n => { n.cardsText = cardsInput.value; }));

    colorInput?.addEventListener('input', () => updateSelectedNode(n => {
      if (cascadeCheck && cascadeCheck.checked) applyColorCascade(n, colorInput.value);
      else n.color = colorInput.value;
    }));

    document.querySelectorAll('.wd-swatch').forEach(sw => {
      sw.addEventListener('click', () => {
        const c = sw.dataset.color;
        colorInput.value = c;
        updateSelectedNode(n => {
          if (cascadeCheck && cascadeCheck.checked) applyColorCascade(n, c);
          else n.color = c;
        });
      });
    });

    document.getElementById('adm-add-sector')?.addEventListener('click', () => {
      const newId = 'novo-setor-' + String(Date.now()).slice(-4);
      treeData.push({
        id: newId,
        title: 'Novo Setor',
        shortTitle: 'Setor',
        subtitle: 'Área principal',
        color: '#7C3AED',
        icon: 'star',
        page: 'habilidades/' + newId + '.html',
        children: []
      });
      selectedId = newId;
      saveAndRefresh('Novo setor criado no 1º nível.');
    });

    document.getElementById('adm-add-child')?.addEventListener('click', () => {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current) return;
      addChildToEntry(current);
    });

    document.getElementById('adm-del-node')?.addEventListener('click', () => {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current) return;
      if (current.depth === 1 && treeData.length <= 1) {
        statusEl.textContent = 'Mantenha ao menos um setor principal no mapa.';
        return;
      }
      current.siblings.splice(current.index, 1);
      selectedId = treeData[0].id;
      saveAndRefresh('Nó removido do mapa.');
    });

    document.getElementById('adm-move-up')?.addEventListener('click', () => {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current || current.index === 0) return;
      const arr = current.siblings;
      [arr[current.index - 1], arr[current.index]] = [arr[current.index], arr[current.index - 1]];
      saveAndRefresh('Ordem atualizada.');
    });

    document.getElementById('adm-move-down')?.addEventListener('click', () => {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current || current.index >= current.siblings.length - 1) return;
      const arr = current.siblings;
      [arr[current.index], arr[current.index + 1]] = [arr[current.index + 1], arr[current.index]];
      saveAndRefresh('Ordem atualizada.');
    });

    document.getElementById('adm-reset-default')?.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      treeData = loadTree();
      selectedId = treeData[0].id;
      saveAndRefresh('Mapa restaurado para a configuração padrão.');
    });

    document.getElementById('adm-save-creds')?.addEventListener('click', () => {
      const nu = document.getElementById('adm-new-user').value.trim();
      const np = document.getElementById('adm-new-pass').value;
      if (!nu || np.length < 4) {
        statusEl.textContent = 'Informe usuário e senha com pelo menos 4 caracteres.';
        return;
      }
      localStorage.setItem(CREDS_KEY, JSON.stringify({ user: nu, pass: np }));
      statusEl.textContent = 'Credenciais do administrador atualizadas neste navegador.';
    });

    function downloadFile(filename, content) {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }

    document.getElementById('adm-dl-js')?.addEventListener('click', () => {
      const code = 'window.WALDVELD_SKILLS_DEFAULT = ' + JSON.stringify(treeData, null, 2) + ';\n';
      downloadFile('skills.js', code);
      statusEl.textContent = 'Arquivo skills.js baixado. Substitua data/skills.js na pasta do projeto.';
    });

    document.getElementById('adm-dl-page')?.addEventListener('click', () => {
      const flat = flatten(treeData);
      const current = flat.find(x => x.node.id === selectedId);
      if (!current) return;
      const html = buildSkillPageHtml(current.node, current);
      downloadFile(current.node.id + '.html', html);
      statusEl.textContent = `Página ${current.node.id}.html baixada. Salve dentro de habilidades/.`;
    });

    document.getElementById('adm-copy-ps')?.addEventListener('click', async () => {
      const flat = flatten(treeData);
      const jsPayload = 'window.WALDVELD_SKILLS_DEFAULT = ' + JSON.stringify(treeData, null, 2) + ';\n';
      const jsB64 = btoa(unescape(encodeURIComponent(jsPayload)));
      const pagesCmds = flat.map(item => {
        const html = buildSkillPageHtml(item.node, item);
        const b64 = btoa(unescape(encodeURIComponent(html)));
        return `[System.IO.File]::WriteAllText((Join-Path (Get-Location) 'habilidades\\${item.node.id}.html'), [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64}')), $utf8)`;
      }).join('\n');

      const fullCmd = `$utf8 = New-Object System.Text.UTF8Encoding $false
New-Item -ItemType Directory -Path 'data','habilidades' -Force | Out-Null
[System.IO.File]::WriteAllText((Join-Path (Get-Location) 'data\\skills.js'), [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${jsB64}')), $utf8)
${pagesCmds}
Write-Host "[OK] Arvore e todas as paginas HTML sincronizadas no projeto!" -ForegroundColor Green`;

      try {
        await navigator.clipboard.writeText(fullCmd);
        statusEl.textContent = 'Comando PowerShell copiado! Cole no terminal do VS Code para gravar data/skills.js e todos os HTMLs.';
      } catch (e) {
        statusEl.textContent = 'Não foi possível acessar a área de transferência; use os botões de download ao lado.';
      }
    });

    refreshAll();
  });
})();



/* WALDVELD TREE DARK MODE CONTROLLER */
(function () {
  const THEME_KEY = 'waldveld_tree_theme';
  const isDark = () => localStorage.getItem(THEME_KEY) === 'dark';

  function applyTreeTheme(dark) {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    const sec = document.getElementById('habilidades');
    if (sec) sec.classList.remove('is-dark-tree');

    const mount = document.getElementById('wd-tree-mount');
    const vp = mount ? (mount.closest('.wd-viewport, [class*="viewport"]') || mount.parentElement) : document.querySelector('.wd-viewport');
    [mount, vp].forEach((box) => {
      if (!box || box.id === 'habilidades' || box === document.body) return;
      box.classList.toggle('is-dark-tree', dark);
      if (dark) {
        box.style.setProperty('background', '#070808', 'important');
        box.style.setProperty('background-color', '#070808', 'important');
      } else {
        box.style.removeProperty('background');
        box.style.removeProperty('background-color');
      }
    });

    const btn = document.getElementById('wd-theme-toggle');
    if (btn) {
      btn.textContent = dark ? 'Árvore: Modo Claro' : 'Árvore: Dark Mode';
      btn.classList.toggle('is-dark-active', dark);
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  function initTheme() {
    const dark = isDark();
    applyTreeTheme(dark);
    const adminBtn = document.querySelector('[data-open-admin]');
    if (adminBtn && adminBtn.parentElement && !document.getElementById('wd-theme-toggle')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'wd-theme-toggle';
      btn.className = 'wd-theme-btn' + (dark ? ' is-dark-active' : '');
      btn.textContent = dark ? 'Árvore: Modo Claro' : 'Árvore: Dark Mode';
      adminBtn.parentElement.insertBefore(btn, adminBtn);
      btn.addEventListener('click', () => {
        const next = !isDark();
        applyTreeTheme(next);
        const mount = document.getElementById('wd-tree-mount');
        let data = window.WALDVELD_SKILLS_DEFAULT || [];
        try {
          const raw = localStorage.getItem('waldveld_skills_tree_v2');
          if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length) data = p; }
        } catch (e) {}
        if (mount && window.renderWaldveldTree) {
          window.renderWaldveldTree(mount, data, {
            tabsEl: document.getElementById('wd-tabs'),
            countEl: document.getElementById('wd-node-count'),
            resetBtn: document.getElementById('wd-reset-btn'),
            darkMode: next
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initTheme);
  else initTheme();
})();
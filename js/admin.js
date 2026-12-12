(function () {
  const STORAGE_TREE_KEY = 'waldveld_tree_data_v1';
  const STORAGE_AUTH_KEY = 'waldveld_auth_override_v1';
  const SESSION_KEY = 'waldveld_admin_session_v1';

  function sha256(ascii) {
    function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
    const mathPow = Math.pow, maxWord = mathPow(2, 32);
    let result = '', words = [], asciiBitLength = ascii.length * 8;
    const hash = [], k = [];
    let primeCounter = 0, isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      words[i >> 2] |= ascii.charCodeAt(i) << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16), oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash.pop();
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  function getAuthConfig() {
    try {
      const ov = localStorage.getItem(STORAGE_AUTH_KEY);
      if (ov) return JSON.parse(ov);
    } catch (_) {}
    return window.WALDVELD_AUTH || { username: 'matheus', passwordHash: '' };
  }

  function loadTreeData() {
    try {
      const saved = localStorage.getItem(STORAGE_TREE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(window.WALDVELD_TREE || []));
  }

  function saveTreeData(tree) {
    try {
      localStorage.setItem(STORAGE_TREE_KEY, JSON.stringify(tree));
    } catch (_) {}
  }

  function slugify(str) {
    return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'habilidade';
  }

  function applyColorCascade(node, color) {
    node.color = color;
    if (Array.isArray(node.children)) {
      node.children.forEach(ch => applyColorCascade(ch, color));
    }
  }

  function buildSkillPageHtml(node, parent, depth) {
    const bc = parent ? `<span>/</span><a href="${parent.id}.html">${parent.title}</a>` : '';
    const level = depth === 1 ? 'Área principal · 1º nível' : `${depth}º nível · Competência`;
    const lead = node.lead || `Atuação técnica, arquitetura e boas práticas em ${node.title}.`;
    const rawCards = (node.cardsText || 'Fundamentos e Arquitetura|Estruturação técnica e critérios de decisão.\nOperação e Prática|Execução auditável, métricas e melhoria contínua.').split('\n').filter(Boolean);
    const cardsHtml = rawCards.map(line => {
      const parts = line.split('|');
      return `<li class="content-item"><h4>${(parts[0] || '').trim()}</h4><p>${(parts[1] || '').trim()}</p></li>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${node.title} — Waldveld</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body id="topo" style="background:#FFFFFF;">
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="../index.html"><span>waldveld</span></a>
      <nav class="site-nav"><a class="nav-link" href="../index.html#habilidades">&larr; Mapa de habilidades</a></nav>
      <a class="nav-cta header-cta-desktop" href="../index.html#contato">Falar comigo</a>
    </div>
  </header>
  <main>
    <section class="skill-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="../index.html">Início</a><span>/</span><a href="../index.html#habilidades">Mapa</a>${bc}<span>/</span><span>${node.title}</span></nav>
        <span class="skill-badge"><span class="area-dot" style="background:${node.color};"></span><span>${level}</span></span>
        <h1 class="skill-hero-title">${node.title}</h1>
        <p class="skill-hero-lead">${lead}</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <span class="kicker">Escopo técnico</span>
        <h2 class="section-title">Frentes de atuação em ${node.title}</h2>
        <ul class="content-items">${cardsHtml}</ul>
        <div style="margin-top:32px;"><a class="related-pill" href="../index.html#habilidades">&larr; Voltar ao mapa radial</a></div>
      </div>
    </section>
  </main>
  <footer class="site-footer"><div class="container"><div class="footer-bottom"><span>&copy; 2026 Matheus H.P. Alves · Waldveld</span><span>${node.title}</span></div></div></footer>
</body>
</html>`;
  }

  function downloadText(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  document.addEventListener('DOMContentLoaded', () => {
    let tree = loadTreeData();
    let isLoggedIn = sessionStorage.getItem(SESSION_KEY) === '1';
    let selectedId = tree[0] ? tree[0].id : null;

    const mountEl = document.getElementById('wd-tree-mount');
    const tabsEl = document.getElementById('wd-tabs');
    const countEl = document.getElementById('wd-node-count');
    const resetBtn = document.getElementById('wd-reset-btn');
    const quickBranchesEl = document.getElementById('quick-branches');

    const adminTriggers = document.querySelectorAll('[data-open-admin]');
    const modalBackdrop = document.getElementById('wd-login-modal');
    const loginForm = document.getElementById('wd-login-form');
    const loginErr = document.getElementById('wd-login-error');
    const adminDock = document.getElementById('wd-admin-dock');

    function findNode(nodes, id, parent = null, depth = 1) {
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].id === id) return { node: nodes[i], parent, list: nodes, index: i, depth };
        if (nodes[i].children) {
          const res = findNode(nodes[i].children, id, nodes[i], depth + 1);
          if (res) return res;
        }
      }
      return null;
    }

    function flatten(nodes, parent = null, depth = 1, out = []) {
      nodes.forEach(n => {
        out.push({ node: n, parent, depth });
        if (n.children) flatten(n.children, n, depth + 1, out);
      });
      return out;
    }

    function renderQuickBranches() {
      if (!quickBranchesEl) return;
      quickBranchesEl.innerHTML = tree.map(sec => {
        const items = flatten([sec]);
        const pills = items.map((it, idx) =>
          `<a class="related-pill" href="${it.node.page}"><span class="area-dot" style="background:${it.node.color || sec.color};"></span>${idx === 0 ? 'Visão geral' : it.node.title}</a>`
        ).join('');
        return `<div class="branch-card"><div class="branch-card-head"><h3 class="branch-card-title"><a href="${sec.page}">${sec.title}</a></h3><span class="area-dot" style="background:${sec.color};"></span></div><div class="related-bar">${pills}</div></div>`;
      }).join('');
    }

    function renderAll() {
      window.renderWaldveldTree(mountEl, tree, {
        tabsEl,
        countEl,
        resetBtn,
        selectedId: isLoggedIn ? selectedId : null,
        onSelectNode: isLoggedIn ? (node) => {
          selectedId = node.id;
          syncEditorForm();
          renderAdminTreeList();
          renderAll();
        } : null
      });
      renderQuickBranches();
    }

    function updateAuthUI() {
      adminTriggers.forEach(btn => {
        btn.classList.toggle('is-logged', isLoggedIn);
        btn.textContent = isLoggedIn ? 'Admin ativo (Configurar)' : 'Área Admin';
      });
      if (adminDock) {
        adminDock.classList.toggle('is-open', isLoggedIn);
      }
      if (isLoggedIn) {
        renderAdminTreeList();
        syncEditorForm();
      }
      renderAll();
    }

    adminTriggers.forEach(btn => {
      btn.addEventListener('click', () => {
        if (isLoggedIn) {
          adminDock.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (modalBackdrop) {
          loginErr.textContent = '';
          modalBackdrop.classList.add('is-open');
          document.getElementById('adm-user').focus();
        }
      });
    });

    if (document.getElementById('wd-login-close')) {
      document.getElementById('wd-login-close').addEventListener('click', () => {
        modalBackdrop.classList.remove('is-open');
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('adm-user').value.trim();
        const p = document.getElementById('adm-pass').value;
        const cfg = getAuthConfig();
        if (u === cfg.username && sha256(p) === cfg.passwordHash) {
          isLoggedIn = true;
          sessionStorage.setItem(SESSION_KEY, '1');
          modalBackdrop.classList.remove('is-open');
          updateAuthUI();
          adminDock.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          loginErr.textContent = 'Usuário ou senha incorretos.';
        }
      });
    }

    const logoutBtn = document.getElementById('adm-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        isLoggedIn = false;
        sessionStorage.removeItem(SESSION_KEY);
        updateAuthUI();
      });
    }

    // Painel Admin
    function renderAdminTreeList() {
      const listEl = document.getElementById('adm-tree-list');
      if (!listEl) return;
      const flat = flatten(tree);
      listEl.innerHTML = flat.map(({ node, depth }) => `
        <div class="wd-tree-row ${node.id === selectedId ? 'is-selected' : ''}" data-id="${node.id}">
          <span style="display:flex;align-items:center;gap:7px;">
            <span class="wd-legend-dot" style="background:${node.color};"></span>
            <span>${'— '.repeat(depth - 1)}${node.title}</span>
          </span>
          <span style="font-size:11px;color:#6B7280;">${depth}º</span>
        </div>
      `).join('');

      listEl.querySelectorAll('.wd-tree-row').forEach(row => {
        row.addEventListener('click', () => {
          selectedId = row.dataset.id;
          syncEditorForm();
          renderAdminTreeList();
          renderAll();
        });
      });
    }

    function syncEditorForm() {
      const found = findNode(tree, selectedId);
      if (!found) return;
      const { node, depth } = found;
      document.getElementById('adm-selected-badge').textContent = `${node.title} (${depth}º nível)`;
      document.getElementById('adm-title').value = node.title || '';
      document.getElementById('adm-short').value = node.shortTitle || '';
      document.getElementById('adm-sub').value = node.subtitle || '';
      document.getElementById('adm-color').value = node.color || '#2563EB';
      document.getElementById('adm-icon').value = node.icon || 'layers';
      document.getElementById('adm-lead').value = node.lead || '';
      document.getElementById('adm-cards').value = node.cardsText || '';
      const openLink = document.getElementById('adm-open-page');
      if (openLink) openLink.href = node.page || '#';
    }

    function setStatus(msg) {
      const st = document.getElementById('adm-status');
      if (st) st.textContent = msg;
    }

    if (adminDock) {
      // Swatches de cores rapidas
      document.querySelectorAll('.wd-swatch').forEach(sw => {
        sw.addEventListener('click', () => {
          const colorInput = document.getElementById('adm-color');
          colorInput.value = sw.dataset.color;
          colorInput.dispatchEvent(new Event('input'));
        });
      });

      ['adm-title', 'adm-short', 'adm-sub', 'adm-color', 'adm-icon', 'adm-lead', 'adm-cards'].forEach(fid => {
        const elInput = document.getElementById(fid);
        if (!elInput) return;
        elInput.addEventListener('input', () => {
          const found = findNode(tree, selectedId);
          if (!found) return;
          const { node } = found;
          node.title = document.getElementById('adm-title').value || 'Sem título';
          node.shortTitle = document.getElementById('adm-short').value || node.title.split(' ')[0];
          node.subtitle = document.getElementById('adm-sub').value;
          const newColor = document.getElementById('adm-color').value;
          if (fid === 'adm-color' && document.getElementById('adm-cascade-color').checked) {
            applyColorCascade(node, newColor);
          } else {
            node.color = newColor;
          }
          node.icon = document.getElementById('adm-icon').value;
          node.lead = document.getElementById('adm-lead').value;
          node.cardsText = document.getElementById('adm-cards').value;

          const newId = slugify(node.title);
          node.id = newId;
          node.page = `habilidades/${newId}.html`;
          selectedId = newId;

          saveTreeData(tree);
          renderAdminTreeList();
          renderAll();
          setStatus('Alteração salva no navegador.');
        });
      });

      // Adicionar Novo Setor (Raiz / 1o Nivel)
      document.getElementById('adm-add-sector').addEventListener('click', () => {
        const idx = tree.length + 1;
        const id = 'novo-setor-' + idx;
        tree.push({
          id,
          shortTitle: 'Novo Setor',
          title: 'Novo Setor ' + idx,
          subtitle: 'Área · 1º Nível',
          color: '#7C3AED',
          icon: 'layers',
          page: `habilidades/${id}.html`,
          lead: 'Descrição geral deste novo setor de atuação.',
          cardsText: 'Frente Principal|Detalhamento técnico desta área.',
          children: []
        });
        selectedId = id;
        saveTreeData(tree);
        renderAdminTreeList();
        syncEditorForm();
        renderAll();
        setStatus('Novo setor (raiz) adicionado!');
      });

      // Adicionar Sub-ramo no no selecionado
      document.getElementById('adm-add-child').addEventListener('click', () => {
        const found = findNode(tree, selectedId);
        if (!found) return;
        const id = 'habilidade-' + Math.floor(Math.random() * 900 + 100);
        found.node.children = found.node.children || [];
        found.node.children.push({
          id,
          title: 'Nova Habilidade',
          subtitle: 'Especialização',
          color: found.node.color,
          icon: 'layers',
          page: `habilidades/${id}.html`,
          lead: `Competência conectada a ${found.node.title}.`,
          cardsText: 'Aplicação Prática|Como esta habilidade é aplicada em projetos reais.',
          children: []
        });
        selectedId = id;
        saveTreeData(tree);
        renderAdminTreeList();
        syncEditorForm();
        renderAll();
        setStatus('Sub-ramo adicionado com sucesso!');
      });

      // Reordenar
      document.getElementById('adm-move-up').addEventListener('click', () => {
        const found = findNode(tree, selectedId);
        if (!found || found.index <= 0) return;
        const tmp = found.list[found.index - 1];
        found.list[found.index - 1] = found.list[found.index];
        found.list[found.index] = tmp;
        saveTreeData(tree);
        renderAdminTreeList();
        renderAll();
      });

      document.getElementById('adm-move-down').addEventListener('click', () => {
        const found = findNode(tree, selectedId);
        if (!found || found.index >= found.list.length - 1) return;
        const tmp = found.list[found.index + 1];
        found.list[found.index + 1] = found.list[found.index];
        found.list[found.index] = tmp;
        saveTreeData(tree);
        renderAdminTreeList();
        renderAll();
      });

      // Remover
      document.getElementById('adm-del-node').addEventListener('click', () => {
        const found = findNode(tree, selectedId);
        if (!found) return;
        if (tree.length <= 1 && found.depth === 1) {
          setStatus('A árvore precisa manter pelo menos 1 setor principal.');
          return;
        }
        found.list.splice(found.index, 1);
        selectedId = tree[0].id;
        saveTreeData(tree);
        renderAdminTreeList();
        syncEditorForm();
        renderAll();
        setStatus('Nó removido.');
      });

      // Exportar data/skills.js
      document.getElementById('adm-dl-js').addEventListener('click', () => {
        downloadText('skills.js', 'window.WALDVELD_TREE = ' + JSON.stringify(tree, null, 2) + ';\n');
        setStatus('Arquivo skills.js baixado! Substitua em data/skills.js.');
      });

      // Exportar pagina HTML do no selecionado
      document.getElementById('adm-dl-page').addEventListener('click', () => {
        const found = findNode(tree, selectedId);
        if (!found) return;
        downloadText(`${found.node.id}.html`, buildSkillPageHtml(found.node, found.parent, found.depth));
        setStatus(`Página ${found.node.id}.html baixada! Salve em habilidades/.`);
      });

      // Copiar comando PowerShell para atualizar data/skills.js e TODAS as paginas HTML de uma vez
      document.getElementById('adm-copy-ps').addEventListener('click', () => {
        const flat = flatten(tree);
        const jsContent = 'window.WALDVELD_TREE = ' + JSON.stringify(tree, null, 2) + ';';
        let ps = `$u = New-Object System.Text.UTF8Encoding $false\n`;
        ps += `New-Item -ItemType Directory -Path 'data','habilidades' -Force | Out-Null\n`;
        ps += `[IO.File]::WriteAllText('data\\skills.js', @'\n${jsContent}\n'@, $u)\n`;
        flat.forEach(({ node, parent, depth }) => {
          const html = buildSkillPageHtml(node, parent, depth);
          ps += `[IO.File]::WriteAllText('habilidades\\${node.id}.html', @'\n${html}\n'@, $u)\n`;
        });
        ps += `Write-Host '[OK] data/skills.js e ${flat.length} paginas HTML sincronizadas!' -ForegroundColor Green`;
        navigator.clipboard.writeText(ps);
        setStatus(`Comando PowerShell copiado! Atualiza data/skills.js + ${flat.length} páginas de uma vez.`);
      });

      // Restaurar padrao do arquivo
      document.getElementById('adm-reset-default').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_TREE_KEY);
        tree = JSON.parse(JSON.stringify(window.WALDVELD_TREE || []));
        selectedId = tree[0] ? tree[0].id : null;
        renderAdminTreeList();
        syncEditorForm();
        renderAll();
        setStatus('Árvore restaurada para o padrão salvo em data/skills.js.');
      });

      // Alterar usuario/senha do Admin
      document.getElementById('adm-save-creds').addEventListener('click', () => {
        const nu = document.getElementById('adm-new-user').value.trim();
        const np = document.getElementById('adm-new-pass').value;
        if (!nu || np.length < 4) {
          setStatus('Informe um usuário válido e senha com ao menos 4 caracteres.');
          return;
        }
        const newCfg = { username: nu, passwordHash: sha256(np) };
        localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(newCfg));
        downloadText('auth-config.js', `window.WALDVELD_AUTH = ${JSON.stringify(newCfg, null, 2)};\n`);
        setStatus('Nova senha salva e auth-config.js baixado (substitua em data/auth-config.js).');
      });
    }

    updateAuthUI();
  });
})();
(function () {
  const STORAGE_KEY = 'waldveld_studio_v1';
  const SESSION_KEY = 'waldveld_admin_logged';
  const CREDS_KEY = 'waldveld_admin_creds_v1';

  const SECTORS = window.WALDVELD_SECTORS || [
    { id: 'computacao', label: 'Engenharia da Computação', short: 'COMPUTAÇÃO' },
    { id: 'dados', label: 'Engenharia de Dados', short: 'DADOS' },
    { id: 'saude', label: 'Saúde', short: 'SAÚDE' },
    { id: 'telecom', label: 'Telecomunicações', short: 'TELECOM' },
    { id: 'arquitetura', label: 'Arquitetura & Evidência', short: 'ARQUITETURA' }
  ];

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

  function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === '1' || localStorage.getItem(SESSION_KEY) === '1';
  }

  function setLoggedIn(val) {
    if (val) {
      sessionStorage.setItem(SESSION_KEY, '1');
      localStorage.setItem(SESSION_KEY, '1');
    } else {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    }
  }

  function getSectorObj(id) {
    return SECTORS.find(s => s.id === id) || SECTORS[0];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.articles) && Array.isArray(parsed.videos)) {
          return parsed;
        }
      }
    } catch (e) {}
    const def = window.WALDVELD_CONTENT_DEFAULT || { articles: [], videos: [] };
    return JSON.parse(JSON.stringify(def));
  }

  let state = loadState();
  let activeArticleFilter = 'all';
  let activeVideoFilter = 'all';
  let currentArticleId = state.articles[0] ? state.articles[0].id : null;
  let currentVideoId = null;

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      alert('Aviso: armazenamento local cheio. Baixe o arquivo content-data.js para backup.');
    }
    renderPublicArticles();
    renderPublicVideos();
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    return (tmp.textContent || tmp.innerText || '').trim();
  }

  function calcReadTime(html) {
    const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 200));
    return { words, mins };
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    } catch (e) {
      return 'RECENTE';
    }
  }

  function formatDateTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function parseYouTubeId(input) {
    if (!input) return null;
    const str = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
      /[?&]v=([a-zA-Z0-9_-]{11})/
    ];
    for (const rx of patterns) {
      const m = str.match(rx);
      if (m && m[1]) return m[1];
    }
    return null;
  }

  function buildYouTubeIframe(ytId, autoplay) {
    const auto = autoplay ? '1' : '0';
    return `
      <iframe
        src="https://www.youtube.com/embed/${ytId}?autoplay=${auto}&rel=0&modestbranding=1&playsinline=1"
        title="Player de vídeo incorporado"
        frameborder="0"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
  }

  /* =========================================================
     1. VITRINE PÚBLICA DE ARTIGOS NA TELA INICIAL (#artigos)
     ========================================================= */
  function renderPublicArticles() {
    const sec = document.getElementById('artigos');
    if (!sec) return;
    const container = sec.querySelector('.container, .wd-container, .section-inner') || sec;

    let mount = document.getElementById('wd-public-articles-wrap');
    if (!mount) {
      const existingGrid = container.querySelector('.articles-grid, .posts-grid, .cards-grid, [class*="grid"]');
      if (existingGrid) existingGrid.remove();
      mount = document.createElement('div');
      mount.id = 'wd-public-articles-wrap';
      container.appendChild(mount);
    }

    const published = state.articles.filter(a => a.status === 'published');
    const filtered = activeArticleFilter === 'all'
      ? published
      : published.filter(a => a.sector === activeArticleFilter);

    const filtersHtml = [
      `<button type="button" class="wd-filter-pill ${activeArticleFilter === 'all' ? 'is-active' : ''}" data-art-filter="all">TODOS (${published.length})</button>`
    ].concat(SECTORS.map(s => {
      const count = published.filter(a => a.sector === s.id).length;
      return `<button type="button" class="wd-filter-pill ${activeArticleFilter === s.id ? 'is-active' : ''}" data-art-filter="${s.id}">${s.short} (${count})</button>`;
    })).join('');

    const cardsHtml = filtered.length === 0
      ? `<div class="wd-empty-hud">NENHUM ARTIGO PUBLICADO NESTE SETOR. ABRA A ÁREA ADMIN PARA ESCREVER E PUBLICAR.</div>`
      : `<div class="wd-hud-grid">${filtered.map(art => {
          const secObj = getSectorObj(art.sector);
          const stats = calcReadTime(art.html);
          const excerpt = art.subtitle || stripHtml(art.html).slice(0, 155) + '...';
          return `
            <article class="wd-art-card" data-read-article="${art.id}" tabindex="0" role="button">
              <div>
                <div class="wd-card-meta">
                  <span class="wd-sector-tag">${secObj.short}</span>
                  <span>${formatDate(art.updatedAt)} · ${stats.mins} MIN</span>
                </div>
                <h3 class="wd-card-title">${art.title || 'Sem título'}</h3>
                <p class="wd-card-excerpt">${excerpt}</p>
              </div>
              <div class="wd-card-footer">
                <span>LER ARTIGO COMPLETO &rarr;</span>
                <span>${(art.versions || []).length} VER.</span>
              </div>
            </article>
          `;
        }).join('')}</div>`;

    mount.innerHTML = `
      <div class="wd-filter-bar">${filtersHtml}</div>
      ${cardsHtml}
    `;

    mount.querySelectorAll('[data-art-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeArticleFilter = btn.getAttribute('data-art-filter');
        renderPublicArticles();
      });
    });

    mount.querySelectorAll('[data-read-article]').forEach(card => {
      const open = () => openArticleReader(card.getAttribute('data-read-article'));
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  /* =========================================================
     2. LEITOR EDITORIAL NA PÁGINA INICIAL
     ========================================================= */
  function openArticleReader(articleId) {
    const art = state.articles.find(a => a.id === articleId);
    if (!art) return;

    let reader = document.getElementById('wd-reader-modal');
    if (!reader) {
      reader = document.createElement('div');
      reader.id = 'wd-reader-modal';
      reader.className = 'wd-modal-backdrop';
      document.body.appendChild(reader);
    }

    const secObj = getSectorObj(art.sector);
    const stats = calcReadTime(art.html);

    reader.innerHTML = `
      <div class="wd-reader-box" role="dialog" aria-modal="true">
        <div class="wd-reader-topbar">
          <div class="wd-reader-meta">
            <span class="wd-sector-tag">${secObj.label.toUpperCase()}</span>
            <span>${formatDate(art.updatedAt)} · ${stats.words} PALAVRAS · ${stats.mins} MIN DE LEITURA</span>
          </div>
          <button type="button" class="wd-hud-close" id="wd-close-reader">FECHAR [ESC]</button>
        </div>
        <div class="wd-reader-scroll">
          <h1 class="wd-reader-title">${art.title}</h1>
          ${art.subtitle ? `<p class="wd-reader-sub">${art.subtitle}</p>` : ''}
          <div class="wd-reader-body" style="font-family: ${art.fontFamily || 'Inter, sans-serif'}; line-height: ${art.lineHeight || '1.8'};">
            ${art.html}
          </div>
        </div>
      </div>
    `;

    reader.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    const closeFn = () => {
      reader.classList.remove('is-open');
      document.body.style.overflow = '';
    };
    reader.querySelector('#wd-close-reader').onclick = closeFn;
    reader.onclick = (e) => { if (e.target === reader) closeFn(); };
  }

  /* =========================================================
     3. PLAYER CINEMA INTERNO (PARA ASSISTIR EM TELA AMPLA NA PÁGINA)
     ========================================================= */
  function openVideoCinema(videoId) {
    const vid = (state.videos || []).find(v => v.id === videoId);
    if (!vid) return;

    // Pausa eventuais players inline abertos nos cartoes para nao duplicar audio
    document.querySelectorAll('.wd-video-stage.is-playing').forEach(st => {
      const yid = st.getAttribute('data-play-yt');
      const dur = st.getAttribute('data-dur') || '';
      st.classList.remove('is-playing');
      st.innerHTML = `
        <img src="https://i.ytimg.com/vi/${yid}/hqdefault.jpg" onerror="this.src='https://i.ytimg.com/vi/${yid}/mqdefault.jpg'" alt="Capa do vídeo" loading="lazy">
        <div class="wd-video-overlay">
          <span class="wd-play-badge">&#9654; ASSISTIR AQUI</span>
          ${dur ? `<span class="wd-dur-badge">${dur}</span>` : ''}
        </div>
      `;
    });

    let cinema = document.getElementById('wd-cinema-modal');
    if (!cinema) {
      cinema = document.createElement('div');
      cinema.id = 'wd-cinema-modal';
      cinema.className = 'wd-modal-backdrop';
      document.body.appendChild(cinema);
    }

    const secObj = getSectorObj(vid.sector);
    const playlist = state.videos || [];
    const curIndex = playlist.findIndex(v => v.id === videoId);
    const nextVid = playlist.length > 1 ? playlist[(curIndex + 1) % playlist.length] : null;

    cinema.innerHTML = `
      <div class="wd-cinema-box" role="dialog" aria-modal="true">
        <div class="wd-reader-topbar">
          <div class="wd-reader-meta">
            <span class="wd-sector-tag">${secObj.label.toUpperCase()}</span>
            <span>REPRODUÇÃO INTERNA · WaldVeld Kern</span>
          </div>
          <div style="display:flex; gap:8px;">
            ${nextVid ? `<button type="button" class="wd-btn-outline" id="wd-cinema-next">PRÓXIMO VÍDEO &rarr;</button>` : ''}
            <button type="button" class="wd-hud-close" id="wd-close-cinema">FECHAR [ESC]</button>
          </div>
        </div>
        <div class="wd-cinema-stage">
          ${buildYouTubeIframe(vid.youtubeId, true)}
        </div>
        <div class="wd-cinema-details">
          <h2 class="wd-card-title" style="font-size:20px !important; margin-bottom:8px !important;">${vid.title}</h2>
          ${vid.description ? `<p class="wd-card-excerpt" style="margin-bottom:0 !important;">${vid.description}</p>` : ''}
        </div>
      </div>
    `;

    cinema.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    const closeCinema = () => {
      cinema.classList.remove('is-open');
      cinema.innerHTML = '';
      document.body.style.overflow = '';
    };

    cinema.querySelector('#wd-close-cinema').onclick = closeCinema;
    if (nextVid) {
      cinema.querySelector('#wd-cinema-next').onclick = () => openVideoCinema(nextVid.id);
    }
    cinema.onclick = (e) => { if (e.target === cinema) closeCinema(); };
  }

  /* =========================================================
     4. VITRINE PÚBLICA DE VÍDEOS DO YOUTUBE (#videos)
     ========================================================= */
  function renderPublicVideos() {
    let sec = document.getElementById('videos');
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'videos';
      sec.className = 'wd-videos-section';
      sec.innerHTML = `
        <div class="container">
          <span class="kicker">TRANSMISSÕES & MÍDIA</span>
          <h2 class="section-title">VÍDEOS NO YOUTUBE</h2>
          <p class="section-lead">Assista diretamente nesta página — análises técnicas, arquitetura de sistemas, dados e demonstrações.</p>
          <div id="wd-public-videos-wrap"></div>
        </div>
      `;
      const sobreSec = document.getElementById('sobre');
      const footerEl = document.querySelector('footer');
      if (sobreSec && sobreSec.parentElement) {
        sobreSec.parentElement.insertBefore(sec, sobreSec);
      } else if (footerEl && footerEl.parentElement) {
        footerEl.parentElement.insertBefore(sec, footerEl);
      } else {
        document.body.appendChild(sec);
      }
    }

    const wrap = document.getElementById('wd-public-videos-wrap');
    if (!wrap) return;

    const allVideos = state.videos || [];
    const filtered = activeVideoFilter === 'all'
      ? allVideos
      : allVideos.filter(v => v.sector === activeVideoFilter);

    const filtersHtml = [
      `<button type="button" class="wd-filter-pill ${activeVideoFilter === 'all' ? 'is-active' : ''}" data-vid-filter="all">TODOS (${allVideos.length})</button>`
    ].concat(SECTORS.map(s => {
      const count = allVideos.filter(v => v.sector === s.id).length;
      return `<button type="button" class="wd-filter-pill ${activeVideoFilter === s.id ? 'is-active' : ''}" data-vid-filter="${s.id}">${s.short} (${count})</button>`;
    })).join('');

    const cardsHtml = filtered.length === 0
      ? `<div class="wd-empty-hud">NENHUM VÍDEO CADASTRADO NESTE SETOR. ADICIONE LINKS DO YOUTUBE NA ÁREA ADMIN.</div>`
      : `<div class="wd-videos-grid">${filtered.map(v => {
          const secObj = getSectorObj(v.sector);
          const thumb = `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`;
          const fallbackThumb = `https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`;
          return `
            <div class="wd-video-card" data-vid-card="${v.id}">
              <div class="wd-video-stage" data-play-yt="${v.youtubeId}" data-dur="${v.duration || ''}" title="Clique para assistir diretamente aqui">
                <img src="${thumb}" onerror="this.src='${fallbackThumb}'" alt="${v.title}" loading="lazy">
                <div class="wd-video-overlay">
                  <span class="wd-play-badge">&#9654; ASSISTIR AQUI</span>
                  ${v.duration ? `<span class="wd-dur-badge">${v.duration}</span>` : ''}
                </div>
              </div>
              <div class="wd-video-info">
                <div class="wd-card-meta">
                  <span class="wd-sector-tag">${secObj.short}</span>
                  <span>PLAYER INTERNO</span>
                </div>
                <h3 class="wd-card-title wd-vid-trigger" data-inline-trigger="${v.id}" style="cursor:pointer;">${v.title}</h3>
                ${v.description ? `<p class="wd-card-excerpt">${v.description}</p>` : ''}
                <div class="wd-card-footer">
                  <button type="button" class="wd-inline-link-btn" data-inline-trigger="${v.id}">ASSISTIR NO CARD &#9654;</button>
                  <button type="button" class="wd-inline-link-btn" data-cinema-trigger="${v.id}">MODO CINEMA &#9974;</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}</div>`;

    wrap.innerHTML = `
      <div class="wd-filter-bar">${filtersHtml}</div>
      ${cardsHtml}
    `;

    wrap.querySelectorAll('[data-vid-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeVideoFilter = btn.getAttribute('data-vid-filter');
        renderPublicVideos();
      });
    });

    function playInlineInCard(cardEl) {
      if (!cardEl) return;
      const stage = cardEl.querySelector('.wd-video-stage');
      if (!stage || stage.classList.contains('is-playing')) return;
      const ytId = stage.getAttribute('data-play-yt');
      stage.innerHTML = buildYouTubeIframe(ytId, true);
      stage.classList.add('is-playing');
    }

    wrap.querySelectorAll('[data-play-yt]').forEach(stage => {
      stage.addEventListener('click', () => {
        playInlineInCard(stage.closest('.wd-video-card'));
      });
    });

    wrap.querySelectorAll('[data-inline-trigger]').forEach(el => {
      el.addEventListener('click', () => {
        const vidId = el.getAttribute('data-inline-trigger');
        const card = wrap.querySelector(`[data-vid-card="${vidId}"]`);
        playInlineInCard(card);
      });
    });

    wrap.querySelectorAll('[data-cinema-trigger]').forEach(btn => {
      btn.addEventListener('click', () => {
        openVideoCinema(btn.getAttribute('data-cinema-trigger'));
      });
    });
  }

  /* =========================================================
     5. ESTÚDIO ADMINISTRATIVO UNIFICADO
     ========================================================= */
  function openStudioModal() {
    let modal = document.getElementById('wd-studio-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'wd-studio-modal';
      modal.className = 'wd-modal-backdrop';
      document.body.appendChild(modal);
    }

    if (!isLoggedIn()) {
      const creds = getCreds();
      modal.innerHTML = `
        <div class="wd-auth-box">
          <span class="kicker">ACESSO RESTRITO</span>
          <h2 class="section-title" style="font-size: 20px; margin: 8px 0 12px;">ESTÚDIO EDITORIAL & ADMIN</h2>
          <p style="font-size: 12.5px; margin-bottom: 14px;">Entre com suas credenciais de administrador para escrever artigos, salvar versões, gerenciar vídeos do YouTube e editar a árvore.</p>
          <label class="wd-lbl-mini">USUÁRIO</label>
          <input type="text" id="wd-studio-user-input" class="wd-hud-input" value="${creds.user}" style="margin-bottom:10px;">
          <label class="wd-lbl-mini">SENHA</label>
          <input type="password" id="wd-studio-pass-input" class="wd-hud-input" placeholder="Digite sua senha" autocomplete="current-password">
          <div id="wd-auth-err" style="color: #F87171; font-size: 11px; margin-top: 8px; display: none;">Usuário ou senha incorretos.</div>
          <div style="display: flex; gap: 10px; margin-top: 18px;">
            <button type="button" id="wd-auth-submit" class="wd-btn-solid" style="flex:1;">ENTRAR NO ESTÚDIO</button>
            <button type="button" id="wd-auth-cancel" class="wd-btn-outline">CANCELAR</button>
          </div>
        </div>
      `;
      modal.classList.add('is-open');
      const uInp = modal.querySelector('#wd-studio-user-input');
      const pInp = modal.querySelector('#wd-studio-pass-input');
      const err = modal.querySelector('#wd-auth-err');
      setTimeout(() => pInp.focus(), 50);

      const tryLogin = () => {
        const cur = getCreds();
        if (uInp.value.trim() === cur.user && pInp.value === cur.pass) {
          setLoggedIn(true);
          renderStudioWorkspace(modal);
        } else {
          err.style.display = 'block';
          pInp.focus();
        }
      };

      modal.querySelector('#wd-auth-submit').onclick = tryLogin;
      pInp.onkeydown = (e) => { if (e.key === 'Enter') tryLogin(); };
      modal.querySelector('#wd-auth-cancel').onclick = () => modal.classList.remove('is-open');
      return;
    }

    renderStudioWorkspace(modal);
  }

  function renderStudioWorkspace(modal) {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (!currentArticleId && state.articles.length > 0) {
      currentArticleId = state.articles[0].id;
    }

    modal.innerHTML = `
      <div class="wd-studio-shell">
        <div class="wd-studio-header">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <span class="wd-sector-tag">WaldVeld Kern // STUDIO</span>
            <div class="wd-studio-tabs">
              <button type="button" class="wd-st-tab is-active" data-st-tab="articles">1. ESCREVER ARTIGOS</button>
              <button type="button" class="wd-st-tab" data-st-tab="videos">2. VÍDEOS YOUTUBE</button>
              <button type="button" class="wd-st-tab" data-st-tab="publish">3. PUBLICAR & CONFIG</button>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <button type="button" id="wd-export-js-top" class="wd-btn-outline" title="Baixar arquivo atualizado para enviar ao GitHub">BAIXAR CONTENT-DATA.JS</button>
            <button type="button" id="wd-close-studio" class="wd-hud-close">FECHAR [ESC]</button>
          </div>
        </div>

        <!-- ABA 1: EDITOR DE ARTIGOS + VERSÕES -->
        <div class="wd-st-pane is-active" id="wd-pane-articles">
          <div class="wd-articles-workspace">
            <aside class="wd-art-sidebar">
              <button type="button" id="wd-new-article-btn" class="wd-btn-solid" style="width:100%; margin-bottom:10px;">+ NOVO ARTIGO</button>
              <select id="wd-admin-art-filter" class="wd-hud-input" style="margin-bottom:10px; font-size:11px;">
                <option value="all">TODOS OS SETORES</option>
                ${SECTORS.map(s => `<option value="${s.id}">${s.label.toUpperCase()}</option>`).join('')}
              </select>
              <div id="wd-admin-art-list" class="wd-scroll-list"></div>
            </aside>

            <section class="wd-editor-main">
              <div class="wd-editor-meta-grid">
                <div style="grid-column: span 2;">
                  <label class="wd-lbl-mini">TÍTULO DO ARTIGO</label>
                  <input type="text" id="wd-ed-title" class="wd-hud-input" placeholder="Digite o título principal do artigo...">
                </div>
                <div>
                  <label class="wd-lbl-mini">SETOR RELACIONADO</label>
                  <select id="wd-ed-sector" class="wd-hud-input">
                    ${SECTORS.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="wd-lbl-mini">STATUS DE PUBLICAÇÃO</label>
                  <select id="wd-ed-status" class="wd-hud-input">
                    <option value="published">PUBLICADO (NA PÁGINA)</option>
                    <option value="draft">RASCUNHO (OCULTO)</option>
                  </select>
                </div>
                <div style="grid-column: span 4;">
                  <label class="wd-lbl-mini">SUBTÍTULO / RESUMO DO CARTÃO</label>
                  <input type="text" id="wd-ed-subtitle" class="wd-hud-input" placeholder="Resumo exibido no cartão da página inicial...">
                </div>
              </div>

              <div class="wd-rich-toolbar" id="wd-rich-toolbar">
                <select id="wd-tb-font" class="wd-tb-select" title="Família da Fonte">
                  <option value="Inter, sans-serif">Fonte: Inter</option>
                  <option value="Georgia, serif">Fonte: Georgia (Editorial)</option>
                  <option value="'JetBrains Mono', monospace">Fonte: JetBrains Mono</option>
                  <option value="Arial, sans-serif">Fonte: Arial</option>
                  <option value="'Times New Roman', serif">Fonte: Times New Roman</option>
                </select>

                <select id="wd-tb-size" class="wd-tb-select" title="Tamanho da Fonte">
                  <option value="12px">12 px</option>
                  <option value="14px">14 px</option>
                  <option value="16px" selected>16 px</option>
                  <option value="18px">18 px</option>
                  <option value="20px">20 px</option>
                  <option value="24px">24 px</option>
                  <option value="28px">28 px</option>
                  <option value="34px">34 px</option>
                </select>

                <select id="wd-tb-lineheight" class="wd-tb-select" title="Espaçamento entre linhas">
                  <option value="1.5">Linha 1.5</option>
                  <option value="1.8" selected>Linha 1.8</option>
                  <option value="2.1">Linha 2.1</option>
                </select>

                <select id="wd-tb-block" class="wd-tb-select" title="Estilo de Bloco">
                  <option value="P">Parágrafo</option>
                  <option value="H1">Título H1</option>
                  <option value="H2">Subtítulo H2</option>
                  <option value="H3">Seção H3</option>
                  <option value="BLOCKQUOTE">Citação</option>
                  <option value="PRE">Código</option>
                </select>

                <span class="wd-tb-sep"></span>

                <button type="button" class="wd-tb-btn" data-cmd="bold" title="Negrito (Ctrl+B)"><b>B</b></button>
                <button type="button" class="wd-tb-btn" data-cmd="italic" title="Itálico (Ctrl+I)"><i>I</i></button>
                <button type="button" class="wd-tb-btn" data-cmd="underline" title="Sublinhado (Ctrl+U)"><u>U</u></button>
                <button type="button" class="wd-tb-btn" data-cmd="strikeThrough" title="Tachado"><s>S</s></button>

                <label class="wd-tb-color" title="Cor do Texto">
                  <span>A</span>
                  <input type="color" id="wd-tb-forecolor" value="#FFFFFF">
                </label>

                <span class="wd-tb-sep"></span>

                <button type="button" class="wd-tb-btn" data-cmd="justifyLeft" title="Alinhar à Esquerda">&#8676;</button>
                <button type="button" class="wd-tb-btn" data-cmd="justifyCenter" title="Centralizar">&#8596;</button>
                <button type="button" class="wd-tb-btn" data-cmd="justifyRight" title="Alinhar à Direita">&#8677;</button>
                <button type="button" class="wd-tb-btn" data-cmd="justifyFull" title="Justificar">&#8801;</button>

                <span class="wd-tb-sep"></span>

                <button type="button" class="wd-tb-btn" data-cmd="indent" title="Aumentar Indentação (Tab)">&#8614; Recuar+</button>
                <button type="button" class="wd-tb-btn" data-cmd="outdent" title="Diminuir Indentação (Shift+Tab)">&#8612; Recuar-</button>
                <button type="button" class="wd-tb-btn" id="wd-tb-firstindent" title="Recuo de Primeira Linha">&para; Recuo 1ª Linha</button>

                <span class="wd-tb-sep"></span>

                <button type="button" class="wd-tb-btn" data-cmd="insertUnorderedList" title="Lista com Marcadores">&bull; Lista</button>
                <button type="button" class="wd-tb-btn" data-cmd="insertOrderedList" title="Lista Numerada">1. Lista</button>
                <button type="button" class="wd-tb-btn" id="wd-tb-table" title="Inserir Tabela 2x2">Tabela</button>
                <button type="button" class="wd-tb-btn" id="wd-tb-link" title="Inserir Link">Link</button>
                <button type="button" class="wd-tb-btn" id="wd-tb-img" title="Inserir Imagem">Imagem</button>
                <button type="button" class="wd-tb-btn" id="wd-tb-yt" title="Incorporar Vídeo YouTube no Texto">YouTube</button>
                <button type="button" class="wd-tb-btn" data-cmd="removeFormat" title="Limpar Formatação">Limpar</button>
              </div>

              <div id="wd-ed-canvas" class="wd-ed-canvas" contenteditable="true" spellcheck="true"></div>

              <div class="wd-editor-bottombar">
                <span id="wd-ed-stats" style="font-size:11px; color:#9CA3AF;">0 palavras · 1 min de leitura</span>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                  <button type="button" id="wd-delete-art-btn" class="wd-btn-danger">EXCLUIR ARTIGO</button>
                  <button type="button" id="wd-save-art-btn" class="wd-btn-solid">SALVAR & PUBLICAR NA PÁGINA</button>
                </div>
              </div>
            </section>

            <aside class="wd-versions-sidebar">
              <span class="wd-lbl-mini">HISTÓRICO DE VERSÕES</span>
              <p style="font-size:11px; margin:4px 0 10px; color:#8E9299;">Salve snapshots numerados e restaure qualquer revisão anterior.</p>
              <input type="text" id="wd-ver-note" class="wd-hud-input" placeholder="Ex: v1.2 · Revisão técnica" style="font-size:11px; margin-bottom:8px;">
              <button type="button" id="wd-save-version-btn" class="wd-btn-outline" style="width:100%; margin-bottom:14px;">+ SALVAR NOVA VERSÃO</button>
              <div id="wd-versions-list" class="wd-scroll-list"></div>
            </aside>
          </div>
        </div>

        <!-- ABA 2: VÍDEOS DO YOUTUBE -->
        <div class="wd-st-pane" id="wd-pane-videos">
          <div class="wd-videos-workspace">
            <aside class="wd-art-sidebar">
              <button type="button" id="wd-new-video-btn" class="wd-btn-solid" style="width:100%; margin-bottom:12px;">+ NOVO VÍDEO YOUTUBE</button>
              <div id="wd-admin-vid-list" class="wd-scroll-list"></div>
            </aside>

            <section class="wd-editor-main" style="max-width: 820px;">
              <div class="wd-editor-meta-grid">
                <div style="grid-column: span 3;">
                  <label class="wd-lbl-mini">LINK DO VÍDEO NO YOUTUBE (URL, SHORTS, LIVE OU ID)</label>
                  <input type="text" id="wd-vid-url" class="wd-hud-input" placeholder="Ex: https://www.youtube.com/watch?v=...">
                </div>
                <div>
                  <label class="wd-lbl-mini">DURAÇÃO (OPCIONAL)</label>
                  <input type="text" id="wd-vid-dur" class="wd-hud-input" placeholder="Ex: 12:45">
                </div>
                <div style="grid-column: span 2;">
                  <label class="wd-lbl-mini">TÍTULO DO VÍDEO</label>
                  <input type="text" id="wd-vid-title" class="wd-hud-input" placeholder="Título exibido na página inicial...">
                </div>
                <div style="grid-column: span 2;">
                  <label class="wd-lbl-mini">SETOR RELACIONADO</label>
                  <select id="wd-vid-sector" class="wd-hud-input">
                    ${SECTORS.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
                  </select>
                </div>
                <div style="grid-column: span 4;">
                  <label class="wd-lbl-mini">DESCRIÇÃO / NOTAS TÉCNICAS</label>
                  <textarea id="wd-vid-desc" class="wd-hud-input" rows="3" placeholder="Resumo do conteúdo abordado no vídeo..."></textarea>
                </div>
              </div>

              <div class="wd-vid-preview-box" id="wd-vid-preview-box">
                <span>COLE UM LINK DO YOUTUBE ACIMA PARA TESTAR O PLAYER INTERNO</span>
              </div>

              <div class="wd-editor-bottombar">
                <span style="font-size:11px; color:#9CA3AF;">O visitante assiste diretamente na seção #videos sem sair do site.</span>
                <div style="display:flex; gap:10px;">
                  <button type="button" id="wd-delete-vid-btn" class="wd-btn-danger">EXCLUIR VÍDEO</button>
                  <button type="button" id="wd-save-vid-btn" class="wd-btn-solid">SALVAR VÍDEO NA PÁGINA</button>
                </div>
              </div>
            </section>
          </div>
        </div>

        <!-- ABA 3: PUBLICAÇÃO GITHUB & ÁRVORE DE COMPETÊNCIAS -->
        <div class="wd-st-pane" id="wd-pane-publish">
          <div style="max-width: 780px; margin: 20px auto; padding: 0 16px; display: flex; flex-direction: column; gap: 18px; overflow-y: auto;">
            <div class="wd-pub-card">
              <span class="wd-sector-tag">PUBLICAÇÃO NO GITHUB PAGES</span>
              <h3 style="margin: 10px 0 8px; font-size: 15px;">PUBLICAR ARTIGOS E VÍDEOS ONLINE PARA TODOS OS VISITANTES</h3>
              <p style="font-size: 13px; margin-bottom: 14px;">Seus textos e vídeos já ficam salvos localmente no navegador. Para publicar no seu repositório do GitHub, baixe (ou copie) o conteúdo de <code>js/content-data.js</code> e rode <code>git push</code>.</p>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" id="wd-export-js-btn" class="wd-btn-solid">BAIXAR JS/CONTENT-DATA.JS</button>
                <button type="button" id="wd-copy-js-btn" class="wd-btn-outline">COPIAR CÓDIGO CONTENT-DATA.JS</button>
                <button type="button" id="wd-export-json-btn" class="wd-btn-outline">BACKUP (.JSON)</button>
                <label class="wd-btn-outline" style="cursor:pointer; display:inline-flex; align-items:center;">
                  RESTAURAR (.JSON)
                  <input type="file" id="wd-import-json-input" accept=".json" style="display:none;">
                </label>
              </div>
            </div>

            <div class="wd-pub-card">
              <span class="wd-sector-tag">MAPA RADIAL DE COMPETÊNCIAS</span>
              <h3 style="margin: 10px 0 8px; font-size: 15px;">EDITAR NÓS E RAMOS DA ÁRVORE</h3>
              <p style="font-size: 13px; margin-bottom: 14px;">Abra o painel estrutural da árvore radial para adicionar ramos, ícones e subtemas.</p>
              <button type="button" id="wd-open-tree-dock-btn" class="wd-btn-outline">ABRIR EDITOR DA ÁRVORE RADIAL</button>
            </div>

            <div class="wd-pub-card">
              <span class="wd-sector-tag">SEGURANÇA</span>
              <h3 style="margin: 10px 0 8px; font-size: 15px;">ALTERAR SENHA DO ADMINISTRADOR</h3>
              <div style="display:flex; gap:10px; max-width:440px;">
                <input type="password" id="wd-new-pass-input" class="wd-hud-input" placeholder="Nova senha (mín. 4 caracteres)">
                <button type="button" id="wd-save-pass-btn" class="wd-btn-outline">ATUALIZAR</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const closeStudio = () => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    };
    modal.querySelector('#wd-close-studio').onclick = closeStudio;

    modal.querySelectorAll('[data-st-tab]').forEach(tabBtn => {
      tabBtn.onclick = () => {
        const target = tabBtn.getAttribute('data-st-tab');
        modal.querySelectorAll('[data-st-tab]').forEach(b => b.classList.toggle('is-active', b === tabBtn));
        modal.querySelectorAll('.wd-st-pane').forEach(p => p.classList.toggle('is-active', p.id === 'wd-pane-' + target));
      };
    });

    // --- EDITOR DE ARTIGOS ---
    const artListEl = modal.querySelector('#wd-admin-art-list');
    const filterSel = modal.querySelector('#wd-admin-art-filter');
    const titleInp = modal.querySelector('#wd-ed-title');
    const subInp = modal.querySelector('#wd-ed-subtitle');
    const sectorSel = modal.querySelector('#wd-ed-sector');
    const statusSel = modal.querySelector('#wd-ed-status');
    const fontSel = modal.querySelector('#wd-tb-font');
    const sizeSel = modal.querySelector('#wd-tb-size');
    const lhSel = modal.querySelector('#wd-tb-lineheight');
    const blockSel = modal.querySelector('#wd-tb-block');
    const canvasEl = modal.querySelector('#wd-ed-canvas');
    const statsEl = modal.querySelector('#wd-ed-stats');
    const verListEl = modal.querySelector('#wd-versions-list');
    const verNoteInp = modal.querySelector('#wd-ver-note');

    function updateEditorStats() {
      const st = calcReadTime(canvasEl.innerHTML);
      statsEl.textContent = `${st.words} palavras · ~${st.mins} min de leitura`;
    }

    function renderVersionsList(art) {
      const vers = (art && art.versions) ? art.versions : [];
      if (vers.length === 0) {
        verListEl.innerHTML = `<div style="font-size:11px; color:#6E7279;">Nenhuma versão salva ainda.</div>`;
        return;
      }
      verListEl.innerHTML = vers.slice().reverse().map((v, revIdx) => {
        const realIdx = vers.length - 1 - revIdx;
        const wCount = calcReadTime(v.html).words;
        return `
          <div class="wd-ver-item">
            <div style="font-weight:600; color:#FFFFFF; font-size:11.5px;">${v.label}</div>
            <div style="font-size:10px; color:#8E9299; margin:3px 0 8px;">${formatDateTime(v.savedAt)} · ${wCount} palavras</div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="wd-mini-btn" data-restore-ver="${realIdx}">RESTAURAR</button>
              <button type="button" class="wd-mini-btn wd-mini-btn--del" data-del-ver="${realIdx}">EXCLUIR</button>
            </div>
          </div>
        `;
      }).join('');

      verListEl.querySelectorAll('[data-restore-ver]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-restore-ver'));
          const chosen = art.versions[idx];
          if (chosen && confirm(`Restaurar "${chosen.label}" no editor?`)) {
            canvasEl.innerHTML = chosen.html;
            updateEditorStats();
          }
        };
      });

      verListEl.querySelectorAll('[data-del-ver]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-del-ver'));
          if (confirm('Excluir esta versão do histórico?')) {
            art.versions.splice(idx, 1);
            persistState();
            renderVersionsList(art);
          }
        };
      });
    }

    function loadArticleIntoEditor(artId) {
      currentArticleId = artId;
      const art = state.articles.find(a => a.id === artId);
      renderArticlesSidebar();
      if (!art) {
        titleInp.value = '';
        subInp.value = '';
        sectorSel.value = 'computacao';
        statusSel.value = 'published';
        canvasEl.innerHTML = '<p>Comece a escrever seu artigo aqui...</p>';
        verListEl.innerHTML = '';
        updateEditorStats();
        return;
      }
      titleInp.value = art.title || '';
      subInp.value = art.subtitle || '';
      sectorSel.value = art.sector || 'computacao';
      statusSel.value = art.status || 'published';
      fontSel.value = art.fontFamily || 'Inter, sans-serif';
      lhSel.value = art.lineHeight || '1.8';
      canvasEl.style.fontFamily = fontSel.value;
      canvasEl.style.lineHeight = lhSel.value;
      canvasEl.innerHTML = art.html || '<p></p>';
      updateEditorStats();
      renderVersionsList(art);
    }

    function renderArticlesSidebar() {
      const f = filterSel.value;
      const list = f === 'all' ? state.articles : state.articles.filter(a => a.sector === f);
      if (list.length === 0) {
        artListEl.innerHTML = `<div style="font-size:11px; color:#6E7279;">Nenhum artigo neste filtro.</div>`;
        return;
      }
      artListEl.innerHTML = list.map(a => {
        const secObj = getSectorObj(a.sector);
        const isSel = a.id === currentArticleId;
        return `
          <div class="wd-side-item ${isSel ? 'is-selected' : ''}" data-pick-art="${a.id}">
            <div style="display:flex; justify-content:space-between; font-size:9.5px; color:#9CA3AF; margin-bottom:4px;">
              <span>${secObj.short}</span>
              <span style="color:${a.status === 'published' ? '#FFFFFF' : '#6E7279'};">${a.status === 'published' ? 'PUBLICADO' : 'RASCUNHO'}</span>
            </div>
            <div style="font-size:12.5px; color:#FFFFFF; font-weight:500; line-height:1.35;">${a.title || 'Artigo sem título'}</div>
          </div>
        `;
      }).join('');

      artListEl.querySelectorAll('[data-pick-art]').forEach(el => {
        el.onclick = () => loadArticleIntoEditor(el.getAttribute('data-pick-art'));
      });
    }

    filterSel.onchange = renderArticlesSidebar;

    modal.querySelectorAll('[data-cmd]').forEach(btn => {
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = () => {
        canvasEl.focus();
        document.execCommand(btn.getAttribute('data-cmd'), false, null);
        updateEditorStats();
      };
    });

    fontSel.onchange = () => {
      canvasEl.style.fontFamily = fontSel.value;
      canvasEl.focus();
      document.execCommand('fontName', false, fontSel.value);
    };

    lhSel.onchange = () => {
      canvasEl.style.lineHeight = lhSel.value;
    };

    sizeSel.onchange = () => {
      canvasEl.focus();
      const px = sizeSel.value;
      document.execCommand('fontSize', false, '4');
      canvasEl.querySelectorAll('font[size="4"]').forEach(f => {
        const span = document.createElement('span');
        span.style.fontSize = px;
        span.innerHTML = f.innerHTML;
        f.replaceWith(span);
      });
      updateEditorStats();
    };

    blockSel.onchange = () => {
      canvasEl.focus();
      document.execCommand('formatBlock', false, blockSel.value);
      updateEditorStats();
    };

    modal.querySelector('#wd-tb-firstindent').onclick = () => {
      canvasEl.focus();
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      let node = sel.anchorNode;
      while (node && node !== canvasEl && !['P', 'DIV', 'BLOCKQUOTE', 'LI'].includes(node.nodeName)) {
        node = node.parentNode;
      }
      if (node && node !== canvasEl) {
        node.style.textIndent = node.style.textIndent === '2em' ? '0px' : '2em';
      }
    };

    modal.querySelector('#wd-tb-forecolor').oninput = (e) => {
      canvasEl.focus();
      document.execCommand('foreColor', false, e.target.value);
    };

    modal.querySelector('#wd-tb-table').onclick = () => {
      canvasEl.focus();
      document.execCommand('insertHTML', false, `
        <table style="width:100%; border-collapse:collapse; margin:16px 0; border:1px solid rgba(255,255,255,0.28);">
          <thead>
            <tr>
              <th style="border:1px solid rgba(255,255,255,0.28); padding:8px; text-align:left;">Parâmetro</th>
              <th style="border:1px solid rgba(255,255,255,0.28); padding:8px; text-align:left;">Especificação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border:1px solid rgba(255,255,255,0.28); padding:8px;">Item 01</td>
              <td style="border:1px solid rgba(255,255,255,0.28); padding:8px;">Descrição técnica</td>
            </tr>
          </tbody>
        </table><p></p>
      `);
    };

    modal.querySelector('#wd-tb-link').onclick = () => {
      const url = prompt('URL do link (https://...):', 'https://');
      if (url) {
        canvasEl.focus();
        document.execCommand('createLink', false, url);
      }
    };

    modal.querySelector('#wd-tb-img').onclick = () => {
      const url = prompt('Cole a URL da imagem (ou caminho img/arquivo.png):');
      if (url) {
        canvasEl.focus();
        document.execCommand('insertHTML', false, `<figure style="margin:18px 0;"><img src="${url}" style="max-width:100%; border:1px solid rgba(255,255,255,0.2);"></figure><p></p>`);
        updateEditorStats();
      }
    };

    modal.querySelector('#wd-tb-yt').onclick = () => {
      const raw = prompt('Cole o link do vídeo do YouTube para incorporar no meio do artigo:');
      const ytId = parseYouTubeId(raw);
      if (ytId) {
        canvasEl.focus();
        document.execCommand('insertHTML', false, `<div class="wd-embed-frame" style="position:relative; padding-bottom:56.25%; height:0; margin:20px 0; border:1px solid rgba(255,255,255,0.2);"><iframe src="https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1&playsinline=1" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" style="position:absolute; top:0; left:0; width:100%; height:100%;" frameborder="0" allowfullscreen></iframe></div><p></p>`);
        updateEditorStats();
      } else if (raw) {
        alert('Link do YouTube inválido.');
      }
    };

    canvasEl.onkeydown = (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        document.execCommand(e.shiftKey ? 'outdent' : 'indent', false, null);
      }
    };
    canvasEl.oninput = updateEditorStats;

    modal.querySelector('#wd-new-article-btn').onclick = () => {
      const newArt = {
        id: 'art-' + Date.now(),
        title: 'Novo Artigo Técnico',
        subtitle: '',
        sector: filterSel.value !== 'all' ? filterSel.value : 'computacao',
        status: 'published',
        fontFamily: 'Inter, sans-serif',
        lineHeight: '1.8',
        updatedAt: new Date().toISOString(),
        html: '<p style="font-size: 16px;">Escreva seu texto aqui...</p>',
        versions: [
          {
            id: 'ver-' + Date.now(),
            label: 'v1.0 · Criação',
            savedAt: new Date().toISOString(),
            html: '<p style="font-size: 16px;">Escreva seu texto aqui...</p>'
          }
        ]
      };
      state.articles.unshift(newArt);
      persistState();
      loadArticleIntoEditor(newArt.id);
    };

    modal.querySelector('#wd-save-art-btn').onclick = () => {
      let art = state.articles.find(a => a.id === currentArticleId);
      if (!art) {
        art = { id: 'art-' + Date.now(), versions: [] };
        state.articles.unshift(art);
        currentArticleId = art.id;
      }
      art.title = titleInp.value.trim() || 'Artigo sem título';
      art.subtitle = subInp.value.trim();
      art.sector = sectorSel.value;
      art.status = statusSel.value;
      art.fontFamily = fontSel.value;
      art.lineHeight = lhSel.value;
      art.html = canvasEl.innerHTML;
      art.updatedAt = new Date().toISOString();

      if (!art.versions || art.versions.length === 0) {
        art.versions = [{
          id: 'ver-' + Date.now(),
          label: 'v1.0 · Versão inicial',
          savedAt: art.updatedAt,
          html: art.html
        }];
      }

      persistState();
      renderArticlesSidebar();
      renderVersionsList(art);
      const saveBtn = modal.querySelector('#wd-save-art-btn');
      saveBtn.textContent = 'SALVO NA PÁGINA!';
      setTimeout(() => { saveBtn.textContent = 'SALVAR & PUBLICAR NA PÁGINA'; }, 1600);
    };

    modal.querySelector('#wd-save-version-btn').onclick = () => {
      const art = state.articles.find(a => a.id === currentArticleId);
      if (!art) {
        alert('Salve o artigo primeiro antes de criar uma versão.');
        return;
      }
      art.versions = art.versions || [];
      const nextNum = art.versions.length + 1;
      const note = verNoteInp.value.trim() || `v1.${nextNum - 1} · Revisão`;
      art.html = canvasEl.innerHTML;
      art.updatedAt = new Date().toISOString();
      art.versions.push({
        id: 'ver-' + Date.now(),
        label: note,
        savedAt: art.updatedAt,
        html: art.html
      });
      verNoteInp.value = '';
      persistState();
      renderVersionsList(art);
    };

    modal.querySelector('#wd-delete-art-btn').onclick = () => {
      if (!currentArticleId) return;
      if (confirm('Excluir permanentemente este artigo e suas versões?')) {
        state.articles = state.articles.filter(a => a.id !== currentArticleId);
        persistState();
        loadArticleIntoEditor(state.articles[0] ? state.articles[0].id : null);
      }
    };

    if (currentArticleId) loadArticleIntoEditor(currentArticleId);
    else renderArticlesSidebar();

    // --- VÍDEOS DO YOUTUBE ---
    const vidListEl = modal.querySelector('#wd-admin-vid-list');
    const vidUrlInp = modal.querySelector('#wd-vid-url');
    const vidDurInp = modal.querySelector('#wd-vid-dur');
    const vidTitleInp = modal.querySelector('#wd-vid-title');
    const vidSectorSel = modal.querySelector('#wd-vid-sector');
    const vidDescInp = modal.querySelector('#wd-vid-desc');
    const vidPreviewEl = modal.querySelector('#wd-vid-preview-box');

    function updateVideoPreview(rawUrl) {
      const ytId = parseYouTubeId(rawUrl);
      if (!ytId) {
        vidPreviewEl.innerHTML = '<span>COLE UM LINK VÁLIDO DO YOUTUBE PARA VISUALIZAR O PLAYER INTERNO</span>';
        return;
      }
      vidPreviewEl.innerHTML = `
        <div style="width:100%; height:260px; border:1px solid rgba(255,255,255,0.2);">
          ${buildYouTubeIframe(ytId, false)}
        </div>
      `;
    }

    vidUrlInp.oninput = () => updateVideoPreview(vidUrlInp.value);

    function renderVideosSidebar() {
      if (state.videos.length === 0) {
        vidListEl.innerHTML = '<div style="font-size:11px; color:#6E7279;">Nenhum vídeo cadastrado.</div>';
        return;
      }
      vidListEl.innerHTML = state.videos.map(v => {
        const secObj = getSectorObj(v.sector);
        const isSel = v.id === currentVideoId;
        return `
          <div class="wd-side-item ${isSel ? 'is-selected' : ''}" data-pick-vid="${v.id}">
            <div style="font-size:9.5px; color:#9CA3AF; margin-bottom:4px;">${secObj.short} ${v.duration ? '· ' + v.duration : ''}</div>
            <div style="font-size:12px; color:#FFFFFF; font-weight:500;">${v.title}</div>
          </div>
        `;
      }).join('');

      vidListEl.querySelectorAll('[data-pick-vid]').forEach(el => {
        el.onclick = () => loadVideoIntoForm(el.getAttribute('data-pick-vid'));
      });
    }

    function loadVideoIntoForm(vidId) {
      currentVideoId = vidId;
      const v = state.videos.find(item => item.id === vidId);
      renderVideosSidebar();
      if (!v) {
        vidUrlInp.value = '';
        vidDurInp.value = '';
        vidTitleInp.value = '';
        vidSectorSel.value = 'computacao';
        vidDescInp.value = '';
        updateVideoPreview('');
        return;
      }
      vidUrlInp.value = v.url || `https://www.youtube.com/watch?v=${v.youtubeId}`;
      vidDurInp.value = v.duration || '';
      vidTitleInp.value = v.title || '';
      vidSectorSel.value = v.sector || 'computacao';
      vidDescInp.value = v.description || '';
      updateVideoPreview(vidUrlInp.value);
    }

    modal.querySelector('#wd-new-video-btn').onclick = () => loadVideoIntoForm(null);

    modal.querySelector('#wd-save-vid-btn').onclick = () => {
      const ytId = parseYouTubeId(vidUrlInp.value);
      if (!ytId) {
        alert('Insira um link válido do YouTube (ex: https://www.youtube.com/watch?v=...)');
        return;
      }
      let v = state.videos.find(item => item.id === currentVideoId);
      if (!v) {
        v = { id: 'vid-' + Date.now(), createdAt: new Date().toISOString() };
        state.videos.unshift(v);
        currentVideoId = v.id;
      }
      v.youtubeId = ytId;
      v.url = vidUrlInp.value.trim();
      v.duration = vidDurInp.value.trim();
      v.title = vidTitleInp.value.trim() || 'Vídeo Técnico';
      v.sector = vidSectorSel.value;
      v.description = vidDescInp.value.trim();

      persistState();
      renderVideosSidebar();
      const btn = modal.querySelector('#wd-save-vid-btn');
      btn.textContent = 'VÍDEO PUBLICADO!';
      setTimeout(() => { btn.textContent = 'SALVAR VÍDEO NA PÁGINA'; }, 1600);
    };

    modal.querySelector('#wd-delete-vid-btn').onclick = () => {
      if (!currentVideoId) return;
      if (confirm('Remover este vídeo da página inicial?')) {
        state.videos = state.videos.filter(v => v.id !== currentVideoId);
        persistState();
        loadVideoIntoForm(state.videos[0] ? state.videos[0].id : null);
      }
    };

    if (state.videos[0]) loadVideoIntoForm(state.videos[0].id);
    else renderVideosSidebar();

    // --- EXPORTAÇÃO PARA GITHUB & CONFIG ---
    function buildContentJsString() {
      return `window.WALDVELD_SECTORS = ${JSON.stringify(SECTORS, null, 2)};\n\nwindow.WALDVELD_CONTENT_DEFAULT = ${JSON.stringify(state, null, 2)};\n`;
    }

    function downloadFile(filename, content, mime) {
      const blob = new Blob([content], { type: mime });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    }

    const exportContentJs = () => {
      downloadFile('content-data.js', buildContentJsString(), 'application/javascript;charset=utf-8');
    };

    modal.querySelector('#wd-export-js-top').onclick = exportContentJs;
    modal.querySelector('#wd-export-js-btn').onclick = exportContentJs;
    modal.querySelector('#wd-copy-js-btn').onclick = () => {
      navigator.clipboard.writeText(buildContentJsString()).then(() => {
        const b = modal.querySelector('#wd-copy-js-btn');
        b.textContent = 'CÓDIGO COPIADO!';
        setTimeout(() => { b.textContent = 'COPIAR CÓDIGO CONTENT-DATA.JS'; }, 1600);
      });
    };

    modal.querySelector('#wd-export-json-btn').onclick = () => {
      downloadFile('waldveld-backup.json', JSON.stringify(state, null, 2), 'application/json');
    };

    modal.querySelector('#wd-import-json-input').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (Array.isArray(imported.articles) && Array.isArray(imported.videos)) {
            state = imported;
            persistState();
            renderStudioWorkspace(modal);
            alert('Backup restaurado com sucesso!');
          }
        } catch (err) {
          alert('Arquivo JSON inválido.');
        }
      };
      reader.readAsText(file);
    };

    modal.querySelector('#wd-open-tree-dock-btn').onclick = () => {
      closeStudio();
      const dock = document.getElementById('wd-admin-dock');
      if (dock) {
        dock.classList.add('is-open');
        dock.style.display = 'block';
      }
    };

    modal.querySelector('#wd-save-pass-btn').onclick = () => {
      const np = modal.querySelector('#wd-new-pass-input').value.trim();
      if (np.length < 4) {
        alert('Escolha uma senha com pelo menos 4 caracteres.');
        return;
      }
      const cur = getCreds();
      localStorage.setItem(CREDS_KEY, JSON.stringify({ user: cur.user, pass: np }));
      modal.querySelector('#wd-new-pass-input').value = '';
      alert('Senha atualizada com sucesso!');
    };
  }

  function initEditorialStudio() {
    renderPublicArticles();
    renderPublicVideos();

    document.querySelectorAll('[data-open-admin]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openStudioModal();
      }, true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const reader = document.getElementById('wd-reader-modal');
        if (reader && reader.classList.contains('is-open')) {
          reader.classList.remove('is-open');
          document.body.style.overflow = '';
        }
        const cinema = document.getElementById('wd-cinema-modal');
        if (cinema && cinema.classList.contains('is-open')) {
          cinema.classList.remove('is-open');
          cinema.innerHTML = '';
          document.body.style.overflow = '';
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEditorialStudio);
  } else {
    initEditorialStudio();
  }
})();
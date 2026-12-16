(function () {
  function initEditorialBlogLayout() {
    const header = document.querySelector('header, .site-header');
    if (header && !document.querySelector('.wd-status-bar')) {
      const statusBar = document.createElement('div');
      statusBar.className = 'wd-status-bar';
      statusBar.innerHTML = `
        <div class="wd-status-inner">
          <span><span class="wd-status-dot">●</span>CADERNO PESSOAL · WALDVElD KERN · ENGENHARIA, DADOS & SAÚDE</span>
          <span id="wd-editorial-clock">--:-- BRT</span>
        </div>
      `;
      header.parentNode.insertBefore(statusBar, header);

      const updateClock = () => {
        const el = document.getElementById('wd-editorial-clock');
        if (el) {
          el.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' BRT';
        }
      };
      updateClock();
      setInterval(updateClock, 15000);

      // Botao de alternancia Tema Night / Day no cabecalho
      const hdrInner = header.querySelector('div') || header;
      if (!document.getElementById('wd-editorial-theme-btn')) {
        const saved = localStorage.getItem('wk-editorial-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);

        const themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'wd-editorial-theme-btn';
        themeBtn.className = 'wd-theme-pill';
        themeBtn.textContent = saved === 'dark' ? 'TEMA / NIGHT' : 'TEMA / DAY';
        themeBtn.addEventListener('click', () => {
          const curr = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', curr);
          localStorage.setItem('wk-editorial-theme', curr);
          themeBtn.textContent = curr === 'dark' ? 'TEMA / NIGHT' : 'TEMA / DAY';
        });

        const cta = hdrInner.querySelector('a[href*="contato"], a[href*="falar"], .btn, .cta-btn');
        if (cta) {
          hdrInner.insertBefore(themeBtn, cta);
        } else {
          hdrInner.appendChild(themeBtn);
        }
      }
    }

    // 2. Hero Editorial em 2 Colunas envolvendo o Carrossel existente
    const carousel = document.querySelector('.wd-hero-carousel');
    if (carousel && !carousel.closest('.wd-editorial-hero-wrap')) {
      const heroWrap = document.createElement('section');
      heroWrap.className = 'wd-editorial-hero-wrap';
      heroWrap.setAttribute('aria-label', 'Apresentação Editorial');

      heroWrap.innerHTML = `
        <div>
          <span class="wd-hero-chip">Ensaios &amp; Notas Técnicas</span>
          <h1 class="wd-hero-headline">Engenharia, dados e arquitetura de sistemas em produção.</h1>
          <p class="wd-hero-dek">Caderno pessoal de estudos, artigos longos, aulas selecionadas e mapas de conhecimento sobre computação, ciência de dados e saúde.</p>
          <div class="wd-hero-byline">
            <span class="wd-avatar-badge">WK</span>
            <div>
              <strong style="display:block;font-size:14px;color:var(--text);">WaldVeld Kern</strong>
              <span class="wd-mono-lbl" style="font-size:10px !important;color:var(--muted) !important;">PUBLICAÇÃO INDEPENDENTE · ATUALIZADA SEMANALMENTE</span>
            </div>
          </div>
          <div class="wd-hero-actions">
            <a href="#artigos" class="wd-btn-editorial wd-btn-editorial--primary">Ler artigos</a>
            <a href="#habilidades" class="wd-btn-editorial">Explorar mapa</a>
          </div>
        </div>
        <div class="wd-hero-vr" aria-hidden="true"></div>
        <div class="wd-hero-frame">
          <span class="wd-frame-badge">Em destaque</span>
          <span class="wd-brk tl"></span><span class="wd-brk tr"></span>
          <span class="wd-brk bl"></span><span class="wd-brk br"></span>
        </div>
      `;

      carousel.parentNode.insertBefore(heroWrap, carousel);
      heroWrap.querySelector('.wd-hero-frame').appendChild(carousel);
    }

    // 3. Secao #artigos em 2 Colunas (Fluxo de Artigos + Sidebar Editorial)
    const artigosSec = document.getElementById('artigos');
    const grid = artigosSec ? artigosSec.querySelector('.wd-hud-grid') : null;
    if (artigosSec && grid && !grid.closest('.wd-blog-columns')) {
      const cols = document.createElement('div');
      cols.className = 'wd-blog-columns';

      const mainCol = document.createElement('div');
      mainCol.className = 'wd-blog-main-stream';

      const sideCol = document.createElement('aside');
      sideCol.className = 'wd-blog-sidebar';
      sideCol.setAttribute('aria-label', 'Barra lateral do blog');

      const authorImg = document.querySelector('#sobre .wd-sobre-photo img');
      const authorAvatarHtml = authorImg
        ? `<img src="${authorImg.getAttribute('src')}" alt="WaldVeld Kern">`
        : `<span class="wd-avatar-badge">WK</span>`;

      sideCol.innerHTML = `
        <div class="wd-side-block">
          <h3 class="wd-side-heading">Mais lidos</h3>
          <ol class="wd-ranked-list" id="wd-side-ranked"></ol>
        </div>
        <div class="wd-side-block">
          <h3 class="wd-side-heading">Tópicos</h3>
          <div class="wd-side-tags" id="wd-side-tags">
            <button type="button" class="wd-side-tag" data-filter-proxy="TODOS">#todos</button>
            <button type="button" class="wd-side-tag" data-filter-proxy="COMPUTAÇÃO">#computação</button>
            <button type="button" class="wd-side-tag" data-filter-proxy="DADOS">#dados</button>
            <button type="button" class="wd-side-tag" data-filter-proxy="SAÚDE">#saúde</button>
            <button type="button" class="wd-side-tag" data-filter-proxy="ARQUITETURA">#arquitetura</button>
            <button type="button" class="wd-side-tag" data-filter-proxy="TELECOM">#telecom</button>
          </div>
        </div>
        <div class="wd-side-block">
          <h3 class="wd-side-heading">Boletim semanal</h3>
          <div class="wd-nl-box">
            <span class="wd-mono-lbl" style="font-size:10px !important;">// DISPATCH EDITORIAL</span>
            <p>Receba os novos textos e cadernos técnicos direto no seu e-mail, sem ruído.</p>
            <form class="wd-nl-row" id="wd-side-nl-form">
              <input type="email" class="wd-nl-input" id="wd-side-nl-email" placeholder="voce@dominio.com" required>
              <button type="submit" class="wd-nl-btn">OK</button>
            </form>
            <span id="wd-side-nl-msg" style="display:block;margin-top:8px;font-family:var(--font-mono);font-size:10px;color:var(--muted);">Cancele quando quiser.</span>
          </div>
        </div>
        <div class="wd-side-block">
          <h3 class="wd-side-heading">Sobre o autor</h3>
          <div class="wd-author-mini">
            ${authorAvatarHtml}
            <div>
              <strong>WaldVeld Kern</strong>
              <p>Pesquisa e escrita sobre engenharia de computação, ciência de dados, saúde e arquitetura de sistemas. <a href="#sobre" style="color:var(--accent);text-decoration:underline;">Ler perfil completo</a></p>
            </div>
          </div>
        </div>
      `;

      grid.parentNode.insertBefore(cols, grid);
      mainCol.appendChild(grid);
      cols.appendChild(mainCol);
      cols.appendChild(sideCol);

      // Conecta tags da sidebar aos botoes de filtro existentes
      sideCol.querySelectorAll('[data-filter-proxy]').forEach(tagBtn => {
        tagBtn.addEventListener('click', () => {
          const term = tagBtn.getAttribute('data-filter-proxy');
          const pills = document.querySelectorAll('.wd-filter-bar .wd-filter-pill');
          if (term === 'TODOS' && pills[0]) {
            pills[0].click();
            return;
          }
          for (const p of pills) {
            if (p.textContent.toUpperCase().includes(term)) {
              p.click();
              return;
            }
          }
          if (pills[0]) pills[0].click();
        });
      });

      // Newsletter feedback
      const nlForm = document.getElementById('wd-side-nl-form');
      if (nlForm) {
        nlForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('wd-side-nl-email');
          const msg = document.getElementById('wd-side-nl-msg');
          if (inp && inp.value.includes('@')) {
            inp.value = '';
            if (msg) {
              msg.style.color = 'var(--accent)';
              msg.textContent = 'Inscrição confirmada no boletim.';
            }
          }
        });
      }

      // Formata os cards dinamicos (1o = Destaque horizontal; demais = Lista editorial + Mais lidos)
      const enhanceArticlesFeed = () => {
        const cards = Array.from(grid.querySelectorAll('.wd-art-card'));
        const rankedList = document.getElementById('wd-side-ranked');
        if (rankedList) rankedList.innerHTML = '';

        cards.forEach((card, idx) => {
          const titleEl = card.querySelector('.wd-card-title');
          const titleText = titleEl ? titleEl.textContent.trim() : 'Artigo';
          const tagEl = card.querySelector('.wd-sector-tag');
          const sectorText = tagEl ? tagEl.textContent.trim() : 'ENSAIO';

          if (rankedList && idx < 5) {
            const li = document.createElement('li');
            li.innerHTML = `<span class="wd-ranked-num">0${idx + 1}</span><span>${titleText}</span>`;
            li.addEventListener('click', () => card.click());
            rankedList.appendChild(li);
          }

          if (idx === 0 && !card.querySelector('.wd-art-featured-banner')) {
            const innerChildren = Array.from(card.children);
            const banner = document.createElement('div');
            banner.className = 'wd-art-featured-banner';
            banner.innerHTML = `
              <span class="wd-mono-lbl" style="font-size:10px !important;">// PAUTA PRINCIPAL</span>
              <svg viewBox="0 0 220 110" width="100%" height="96" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="0" y1="90" x2="220" y2="90" stroke="rgba(201,169,110,0.28)" stroke-width="1"/>
                <polyline points="8,82 48,60 88,70 132,34 176,48 212,20" stroke="#C9A96E" stroke-width="1.5"/>
                <circle cx="132" cy="34" r="3.5" fill="#C9A96E"/>
                <circle cx="212" cy="20" r="3.5" fill="#5EEAD4"/>
              </svg>
              <span class="wd-mono-lbl" style="font-size:10px !important;color:var(--muted) !important;">${sectorText}</span>
            `;
            const contentWrap = document.createElement('div');
            contentWrap.className = 'wd-art-content-wrap';
            innerChildren.forEach(ch => contentWrap.appendChild(ch));
            card.appendChild(banner);
            card.appendChild(contentWrap);
          } else if (idx > 0 && !card.querySelector('.wd-art-mini-thumb') && !card.querySelector('.wd-art-featured-banner')) {
            const innerChildren = Array.from(card.children);
            const mini = document.createElement('div');
            mini.className = 'wd-art-mini-thumb';
            mini.innerHTML = `
              <svg viewBox="0 0 112 86" width="112" height="86" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 64 L40 44 L68 52 L100 24" stroke="#C9A96E" stroke-width="1.3"/>
                <circle cx="68" cy="52" r="2.5" fill="#C9A96E"/>
                <circle cx="100" cy="24" r="2.5" fill="#5EEAD4"/>
              </svg>
            `;
            const textCol = document.createElement('div');
            innerChildren.forEach(ch => textCol.appendChild(ch));
            card.appendChild(mini);
            card.appendChild(textCol);
          }
        });
      };

      enhanceArticlesFeed();
      const observer = new MutationObserver(() => {
        observer.disconnect();
        enhanceArticlesFeed();
        observer.observe(grid, { childList: true });
      });
      observer.observe(grid, { childList: true });
    }

    // 4. Rodape estruturado em 4 colunas (estilo Blog WK)
    const footer = document.querySelector('footer, .site-footer');
    if (footer && !footer.querySelector('.wd-footer-grid')) {
      const logoImg = document.querySelector('header img');
      const logoSrc = logoImg ? logoImg.getAttribute('src') : '';
      const brandLogoHtml = logoSrc ? `<img src="${logoSrc}" alt="WK">` : '';

      footer.innerHTML = `
        <div class="wd-footer-grid">
          <div class="wd-footer-col">
            <a href="#topo" class="wd-footer-brand-row">
              ${brandLogoHtml}
              <span>WaldVeld Kern</span>
            </a>
            <p style="font-size:13.5px !important;color:var(--muted) !important;margin:0 !important;">
              Blog pessoal e caderno técnico sobre engenharia de computação, ciência de dados, saúde e arquitetura de sistemas.
            </p>
          </div>
          <div class="wd-footer-col">
            <h4>Publicação</h4>
            <ul>
              <li><a href="#artigos">Artigos</a></li>
              <li><a href="#videos">Vídeos</a></li>
              <li><a href="#habilidades">Mapa de habilidades</a></li>
              <li><a href="#sobre">Sobre o autor</a></li>
            </ul>
          </div>
          <div class="wd-footer-col">
            <h4>Temas</h4>
            <ul>
              <li><a href="#artigos">Engenharia de Computação</a></li>
              <li><a href="#artigos">Engenharia de Dados</a></li>
              <li><a href="#artigos">Saúde &amp; Evidência</a></li>
              <li><a href="#artigos">Telecomunicações</a></li>
            </ul>
          </div>
          <div class="wd-footer-col">
            <h4>Contato</h4>
            <ul>
              <li><a href="#sobre">Perfil &amp; Trajetória</a></li>
              <li><a href="#artigos">Boletim Semanal</a></li>
              <li><a href="#topo">Voltar ao topo ↑</a></li>
            </ul>
          </div>
        </div>
        <div class="wd-footer-bottom">
          <span>© 2026 WALDVElD KERN · TODOS OS DIREITOS RESERVADOS.</span>
          <span>EDIÇÃO PESSOAL · DESIGN EDITORIAL</span>
        </div>
      `;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEditorialBlogLayout);
  } else {
    initEditorialBlogLayout();
  }

  function initCleanBleedSlideshow() {
    const heroWrap = document.querySelector('.wd-editorial-hero-wrap');
    const carousel = document.querySelector('.wd-hero-carousel');
    if (!heroWrap || !carousel) return;

    const oldBg = heroWrap.querySelector('.wd-hero-bg-layer');
    if (oldBg) {
      document.body.appendChild(carousel);
      oldBg.remove();
    }

    const contentInner = heroWrap.querySelector('.wd-hero-content-inner');

    let stage = heroWrap.querySelector('.wd-bleed-stage');
    if (!stage) {
      stage = document.createElement('div');
      stage.className = 'wd-bleed-stage';
      stage.setAttribute('aria-hidden', 'true');
    }

    let scrim = heroWrap.querySelector('.wd-bleed-scrim');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'wd-bleed-scrim';
      scrim.setAttribute('aria-hidden', 'true');
    }

    // Garante a ordem exata no DOM: 1. Fotos -> 2. Degrade -> 3. Texto na frente
    heroWrap.appendChild(stage);
    heroWrap.appendChild(scrim);
    if (contentInner) {
      heroWrap.appendChild(contentInner);
    }

    const urls = [];
    carousel.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src') || img.currentSrc || img.getAttribute('data-src');
      if (src && !urls.includes(src)) {
        urls.push(src);
      }
    });

    if (urls.length === 0) return;

    stage.innerHTML = '';
    const slides = urls.map((src, index) => {
      const im = document.createElement('img');
      im.src = src;
      im.alt = '';
      im.draggable = false;
      im.setAttribute('aria-hidden', 'true');
      im.className = 'wd-bleed-img' + (index === 0 ? ' is-visible' : '');
      stage.appendChild(im);
      return im;
    });

    if (slides.length > 1) {
      let current = 0;
      setInterval(() => {
        slides[current].classList.remove('is-visible');
        current = (current + 1) % slides.length;
        slides[current].classList.add('is-visible');
      }, 5000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initCleanBleedSlideshow();
      setTimeout(initCleanBleedSlideshow, 300);
    });
  } else {
    initCleanBleedSlideshow();
    setTimeout(initCleanBleedSlideshow, 300);
  }
})();

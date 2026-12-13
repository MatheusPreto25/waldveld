/* ==========================================================================
   WALDVELD — Interatividade progressiva (zero dependências, compatível file://)
   ========================================================================== */

(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Árvore de habilidades: exclusividade dos <details>, Escape e clique fora
     ------------------------------------------------------------------------ */
  var areaNodes = Array.prototype.slice.call(document.querySelectorAll('.wd-d'));

  function closeAllAreas(exceptNode) {
    areaNodes.forEach(function (node) {
      if (node !== exceptNode) node.open = false;
    });
  }

  areaNodes.forEach(function (node) {
    node.addEventListener('toggle', function () {
      if (node.open) closeAllAreas(node);
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.wd-d')) closeAllAreas(null);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllAreas(null);
      var mobileNav = document.querySelector('.mobile-nav');
      if (mobileNav && mobileNav.open) mobileNav.open = false;
      hideSkillInspector();
    }
  });

  /* ------------------------------------------------------------------------
     2. Árvore de habilidades: inspeção interativa dos nós de 2º e 3º nível
     ------------------------------------------------------------------------ */
  var skillNodes = Array.prototype.slice.call(document.querySelectorAll('.wd-skill-node'));
  var inspector = document.getElementById('wd-inspector');
  var inspDot = document.getElementById('wd-inspector-dot');
  var inspMeta = document.getElementById('wd-inspector-meta-text');
  var inspTitle = document.getElementById('wd-inspector-title');
  var inspDesc = document.getElementById('wd-inspector-desc');
  var inspLink = document.getElementById('wd-inspector-link');
  var inspClose = document.getElementById('wd-inspector-close');

  function hideSkillInspector() {
    skillNodes.forEach(function (n) { n.classList.remove('wd-is-selected'); });
    if (inspector) inspector.hidden = true;
  }

  function openSkillInspector(node) {
    if (!inspector) return;
    closeAllAreas(null);
    skillNodes.forEach(function (n) { n.classList.toggle('wd-is-selected', n === node); });

    if (inspDot) inspDot.style.background = node.getAttribute('data-color') || '#14170F';
    if (inspMeta) inspMeta.textContent = (node.getAttribute('data-area') || '') + ' · ' + (node.getAttribute('data-level') || '');
    if (inspTitle) inspTitle.textContent = node.getAttribute('data-skill') || '';
    if (inspDesc) inspDesc.textContent = node.getAttribute('data-desc') || '';
    if (inspLink) {
      inspLink.setAttribute('href', node.getAttribute('data-target') || '#conteudos');
      inspLink.setAttribute('data-skill-key', node.getAttribute('data-skill-key') || '');
    }
    inspector.hidden = false;
  }

  skillNodes.forEach(function (node) {
    node.addEventListener('click', function (e) {
      e.stopPropagation();
      if (node.classList.contains('wd-is-selected')) {
        hideSkillInspector();
      } else {
        openSkillInspector(node);
      }
    });

    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSkillInspector(node);
      }
    });
  });

  if (inspClose) {
    inspClose.addEventListener('click', hideSkillInspector);
  }

  /* Destaque suave no bloco e item de #conteudos ao navegar pela árvore */
  function highlightContentTarget(hash, skillKey) {
    var block = hash ? document.querySelector(hash) : null;
    if (!block) return;

    document.querySelectorAll('.content-block.is-highlighted, .content-item.is-highlighted').forEach(function (el) {
      el.classList.remove('is-highlighted');
    });

    block.classList.add('is-highlighted');
    var subItem = skillKey ? block.querySelector('[data-skill-card="' + skillKey + '"]') : null;
    if (subItem) subItem.classList.add('is-highlighted');

    window.setTimeout(function () {
      block.classList.remove('is-highlighted');
      if (subItem) subItem.classList.remove('is-highlighted');
    }, 2600);
  }

  document.querySelectorAll('.wd-card-link, #wd-inspector-link').forEach(function (link) {
    link.addEventListener('click', function () {
      var hash = link.getAttribute('href');
      var key = link.getAttribute('data-skill-key') || '';
      closeAllAreas(null);
      highlightContentTarget(hash, key);
    });
  });

  /* ------------------------------------------------------------------------
     3. Árvore: zoom (Ctrl+roda, pinça 2 dedos) e arrastar sem botões visíveis
     ------------------------------------------------------------------------ */
  var vp = document.getElementById('wd-viewport');
  var sizer = document.getElementById('wd-sizer');
  var stage = document.getElementById('wd-stage');

  if (vp && sizer && stage) {
    var BASE_W = 900;
    var BASE_H = 720;
    var MIN_SCALE = 0.6;
    var MAX_SCALE = 2.5;
    var scale = 1;

    function clamp(val, min, max) {
      return Math.min(max, Math.max(min, val));
    }

    function applyScale(nextScale, originClientX, originClientY) {
      var clamped = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      if (clamped === scale) return;

      var rect = vp.getBoundingClientRect();
      var relX = originClientX != null ? originClientX - rect.left : rect.width / 2;
      var relY = originClientY != null ? originClientY - rect.top : rect.height / 2;
      var contentX = (vp.scrollLeft + relX) / scale;
      var contentY = (vp.scrollTop + relY) / scale;

      scale = clamped;
      stage.style.transform = 'scale(' + scale.toFixed(4) + ')';
      sizer.style.width = Math.round(BASE_W * scale) + 'px';
      sizer.style.height = Math.round(BASE_H * scale) + 'px';

      vp.scrollLeft = Math.max(0, contentX * scale - relX);
      vp.scrollTop = Math.max(0, contentY * scale - relY);
    }

    vp.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.1 : 0.91;
      applyScale(scale * factor, e.clientX, e.clientY);
    }, { passive: false });

    /* Duplo clique em área vazia do palco redefine escala para o padrão */
    vp.addEventListener('dblclick', function (e) {
      if (e.target.closest('summary, a, .wd-card, .wd-skill-node')) return;
      applyScale(1, e.clientX, e.clientY);
      if (vp.scrollWidth > vp.clientWidth) {
        vp.scrollLeft = Math.round((vp.scrollWidth - vp.clientWidth) / 2);
      }
      vp.scrollTop = 0;
    });

    var pinchStartDist = 0;
    var pinchStartScale = 1;

    function touchDistance(t1, t2) {
      return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    }

    vp.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        pinchStartDist = touchDistance(e.touches[0], e.touches[1]);
        pinchStartScale = scale;
      }
    }, { passive: true });

    vp.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        var dist = touchDistance(e.touches[0], e.touches[1]);
        var midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        var midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        applyScale(pinchStartScale * (dist / pinchStartDist), midX, midY);
      }
    }, { passive: false });

    vp.addEventListener('touchend', function (e) {
      if (e.touches.length < 2) pinchStartDist = 0;
    }, { passive: true });

    var dragging = false;
    var dragStartX = 0;
    var dragStartY = 0;
    var dragScrollLeft = 0;
    var dragScrollTop = 0;

    vp.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      if (e.target.closest('summary, a, .wd-card, .wd-skill-node')) return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragScrollLeft = vp.scrollLeft;
      dragScrollTop = vp.scrollTop;
      vp.classList.add('wd-dragging');
    });

    window.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      vp.scrollLeft = dragScrollLeft - (e.clientX - dragStartX);
      vp.scrollTop = dragScrollTop - (e.clientY - dragStartY);
    });

    window.addEventListener('mouseup', function () {
      if (!dragging) return;
      dragging = false;
      vp.classList.remove('wd-dragging');
    });

    if (vp.scrollWidth > vp.clientWidth) {
      vp.scrollLeft = Math.round((vp.scrollWidth - vp.clientWidth) / 2);
    }
  }

  /* ------------------------------------------------------------------------
     4. Carrossel: botões, indicadores, teclado, pausa no hover e swipe mobile
     ------------------------------------------------------------------------ */
  var carousel = document.querySelector('.carousel');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.carousel-dot'));
  var currentSlide = 0;
  var autoTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      var active = i === currentSlide;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach(function (d, i) {
      var active = i === currentSlide;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function stopAutoplay() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoplay() {
    if (reducedMotion || slides.length < 2) return;
    stopAutoplay();
    autoTimer = window.setInterval(function () {
      showSlide(currentSlide + 1);
    }, 5000);
  }

  document.querySelectorAll('.carousel-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
      showSlide(currentSlide + dir);
      startAutoplay();
    });
  });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var idx = parseInt(dot.getAttribute('data-slide'), 10) || 0;
      showSlide(idx);
      startAutoplay();
    });
  });

  if (carousel) {
    carousel.addEventListener('pointerdown', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);

    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        showSlide(currentSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        showSlide(currentSlide - 1);
      }
    });

    var swipeStartX = 0;
    carousel.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) swipeStartX = e.touches[0].clientX;
    }, { passive: true });

    carousel.addEventListener('touchend', function (e) {
      if (!swipeStartX || e.changedTouches.length !== 1) return;
      var delta = e.changedTouches[0].clientX - swipeStartX;
      swipeStartX = 0;
      if (Math.abs(delta) > 45) {
        showSlide(currentSlide + (delta < 0 ? 1 : -1));
        startAutoplay();
      }
    }, { passive: true });
  }

  startAutoplay();

  /* ------------------------------------------------------------------------
     5. Vídeos: filtro por área + player YouTube sob demanda (youtube-nocookie)
     ------------------------------------------------------------------------ */
  var videoStage = document.getElementById('video-stage');
  var videoCards = Array.prototype.slice.call(document.querySelectorAll('.video-card'));
  var filterPills = Array.prototype.slice.call(document.querySelectorAll('.filter-pill'));
  var videoCount = document.getElementById('video-count');

  function applyVideoFilter(category) {
    var visible = 0;
    videoCards.forEach(function (card) {
      var match = category === 'todos' || card.getAttribute('data-category') === category;
      card.hidden = !match;
      if (match) visible += 1;
    });
    filterPills.forEach(function (pill) {
      var active = pill.getAttribute('data-filter') === category;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (videoCount) {
      videoCount.textContent = visible + (visible === 1 ? ' vídeo' : ' vídeos');
    }
  }

  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      applyVideoFilter(pill.getAttribute('data-filter') || 'todos');
    });
  });

  function renderStandbyMessage(title, metaText) {
    if (!videoStage) return;
    videoStage.textContent = '';

    var box = document.createElement('div');
    box.className = 'video-standby';

    var h3 = document.createElement('h3');
    h3.className = 'video-standby-title';
    h3.textContent = title;

    var p = document.createElement('p');
    p.className = 'video-standby-meta';
    p.textContent = metaText;

    box.appendChild(h3);
    box.appendChild(p);
    videoStage.appendChild(box);
  }

  videoCards.forEach(function (card) {
    card.addEventListener('click', function () {
      if (!videoStage) return;
      var ytId = (card.getAttribute('data-yt-id') || '').trim();
      var title = card.getAttribute('data-title') || 'Vídeo técnico';
      var area = card.getAttribute('data-area') || '';
      var duration = card.getAttribute('data-duration') || '';

      videoCards.forEach(function (c) { c.classList.remove('is-playing'); });
      card.classList.add('is-playing');

      if (ytId && /^[A-Za-z0-9_-]{11}$/.test(ytId)) {
        videoStage.textContent = '';
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?rel=0';
        iframe.title = title;
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        videoStage.appendChild(iframe);
      } else {
        renderStandbyMessage(
          title,
          area + (duration ? ' · ' + duration : '') + ' — Preencha o ID do YouTube no atributo data-yt-id deste card no index.html para ativar o player.'
        );
      }

      if (window.innerWidth < 760) {
        videoStage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. ScrollSpy leve no cabeçalho (indica seção visível)
     ------------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav .nav-link'));
  var watchedSections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && watchedSections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          var isCurrent = link.getAttribute('href') === id;
          link.classList.toggle('is-current', isCurrent);
          if (isCurrent) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    watchedSections.forEach(function (sec) { observer.observe(sec); });
  }

  /* ------------------------------------------------------------------------
     7. Contato: validação amigável, envio assíncrono Formspree / fallback mailto
        e botão de copiar e-mail
     ------------------------------------------------------------------------ */
  var copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var addr = copyBtn.getAttribute('data-email') || 'matheushpa25@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(function () {
          copyBtn.textContent = 'E-mail copiado';
          window.setTimeout(function () { copyBtn.textContent = 'Copiar e-mail'; }, 2200);
        });
      }
    });
  }

  var form = document.getElementById('contact-form');
  var statusEl = document.getElementById('form-status');
  var nomeInput = document.getElementById('contato-nome');
  var emailInput = document.getElementById('contato-email');
  var msgInput = document.getElementById('contato-msg');
  var nomeErr = document.getElementById('err-nome');
  var emailErr = document.getElementById('err-email');

  function validateField(input, errEl, checkFn, message) {
    if (!input) return true;
    var ok = checkFn((input.value || '').trim());
    input.classList.toggle('is-invalid', !ok);
    if (errEl) errEl.textContent = ok ? '' : message;
    return ok;
  }

  if (nomeInput) {
    nomeInput.addEventListener('blur', function () {
      validateField(nomeInput, nomeErr, function (v) { return v.length >= 2; }, 'Informe seu nome.');
    });
  }

  if (emailInput) {
    emailInput.addEventListener('blur', function () {
      validateField(emailInput, emailErr, function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Informe um e-mail válido.');
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      var validName = validateField(nomeInput, nomeErr, function (v) { return v.length >= 2; }, 'Informe seu nome.');
      var validEmail = validateField(emailInput, emailErr, function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Informe um e-mail válido.');
      if (!validName || !validEmail) {
        e.preventDefault();
        return;
      }

      var action = form.getAttribute('action') || '';
      var nome = (nomeInput.value || '').trim();
      var email = (emailInput.value || '').trim();
      var msg = (msgInput ? msgInput.value : '').trim();

      if (action.indexOf('SEU_ENDPOINT_FORMSPREE') !== -1) {
        e.preventDefault();
        var subject = encodeURIComponent('Contato via portfólio Waldveld — ' + nome);
        var body = encodeURIComponent('Nome: ' + nome + '\nE-mail: ' + email + (msg ? '\n\nMensagem:\n' + msg : ''));
        if (statusEl) statusEl.textContent = 'Abrindo seu aplicativo de e-mail para concluir o envio.';
        window.location.href = 'mailto:matheushpa25@gmail.com?subject=' + subject + '&body=' + body;
        return;
      }

      /* Envio assíncrono quando o Formspree estiver configurado */
      if (window.fetch) {
        e.preventDefault();
        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        if (statusEl) statusEl.textContent = 'Enviando mensagem...';

        fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        }).then(function (res) {
          if (res.ok) {
            form.reset();
            if (statusEl) statusEl.textContent = 'Mensagem enviada com sucesso. Obrigado pelo contato.';
          } else {
            if (statusEl) statusEl.textContent = 'Não foi possível enviar agora. Use o e-mail direto ao lado.';
          }
        }).catch(function () {
          if (statusEl) statusEl.textContent = 'Sem conexão para envio. Use o e-mail direto ao lado.';
        }).finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Menu mobile: fecha ao selecionar âncora ou clicar fora
     ------------------------------------------------------------------------ */
  var mobileNav = document.querySelector('.mobile-nav');
  if (mobileNav) {
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.open = false;
      });
    });

    document.addEventListener('click', function (e) {
      if (mobileNav.open && !e.target.closest('.mobile-nav')) {
        mobileNav.open = false;
      }
    });
  }
})();


/* WALDVELD CAROUSEL DOM ENHANCER */
(function () {
  function initHeroCarousel() {
    const carousel = document.querySelector('.wd-hero-carousel');
    if (!carousel || carousel.dataset.wdEnhanced === '1') return;
    carousel.dataset.wdEnhanced = '1';

    const allBtns = Array.from(carousel.querySelectorAll('button'));
    const dots = [];

    allBtns.forEach((btn) => {
      const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.textContent || '')).trim().toLowerCase();
      const hasSvg = Boolean(btn.querySelector('svg'));
      const isDot =
        !hasSvg &&
        (btn.hasAttribute('data-slide') ||
          btn.hasAttribute('data-index') ||
          btn.className.toLowerCase().includes('dot') ||
          btn.className.toLowerCase().includes('indicator') ||
          label.includes('slide') ||
          label.includes('ir para'));

      if (isDot) {
        btn.classList.add('wd-hero-dot');
        dots.push(btn);
      } else {
        // Remove qualquer botao de seta (< ou >)
        btn.classList.add('wd-hero-arrow');
        btn.style.display = 'none';
      }
    });

    if (dots.length > 0) {
      const dotsParent = dots[0].parentElement;
      if (dotsParent) {
        dotsParent.classList.add('wd-hero-dots-wrap');
        const bar = dotsParent.parentElement && dotsParent.parentElement !== carousel ? dotsParent.parentElement : dotsParent;
        bar.classList.add('wd-hero-controls');
      }

      // Temporizador unico e rigoroso de 5 em 5 segundos (5000ms)
      let timerId = null;
      function advanceSlide() {
        if (document.hidden) return;
        const activeIdx = dots.findIndex((d) =>
          d.classList.contains('is-active') ||
          d.classList.contains('active') ||
          d.getAttribute('aria-selected') === 'true' ||
          d.getAttribute('aria-current') === 'true'
        );
        const nextIdx = activeIdx >= 0 ? (activeIdx + 1) % dots.length : 1 % dots.length;
        dots[nextIdx].click();
      }

      function restartTimer() {
        if (timerId) clearInterval(timerId);
        timerId = setInterval(advanceSlide, 5000);
      }

      dots.forEach((d) => {
        d.addEventListener('click', restartTimer);
      });

      restartTimer();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroCarousel);
  } else {
    initHeroCarousel();
  }
})();
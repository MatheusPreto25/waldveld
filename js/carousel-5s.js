(function () {
  function startExactCarousel() {
    const carousel = document.querySelector('.wd-hero-carousel');
    if (!carousel || carousel.dataset.wdExact5s === '1') return;
    carousel.dataset.wdExact5s = '1';

    // 1. Localiza os containers reais de cada slide a partir das imagens do carrossel
    const imgs = Array.from(carousel.querySelectorAll('img'));
    const slideSet = new Set();

    imgs.forEach((img) => {
      let node = img.parentElement;
      while (node && node !== carousel) {
        const parent = node.parentElement;
        if (parent && parent.children.length >= 2) {
          const siblingImgs = Array.from(parent.children).filter((el) => el.querySelector && el.querySelector('img'));
          if (siblingImgs.length >= 2) {
            siblingImgs.forEach((s) => slideSet.add(s));
            break;
          }
        }
        node = parent;
      }
    });

    const slides = Array.from(slideSet);
    if (slides.length < 2) return;

    slides.forEach((s) => s.classList.add('wd-slide-item'));

    // 2. Localiza os botoes indicadores e remove completamente qualquer seta (< ou >)
    const rawButtons = Array.from(carousel.querySelectorAll('button'));
    const dots = [];

    rawButtons.forEach((btn) => {
      const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.textContent || '')).trim().toLowerCase();
      const hasSvg = Boolean(btn.querySelector('svg'));
      const isArrow =
        hasSvg ||
        label.includes('anterior') ||
        label.includes('próximo') ||
        label.includes('proximo') ||
        label.includes('prev') ||
        label.includes('next') ||
        label === '<' || label === '>' || label === '‹' || label === '›' || label === '←' || label === '→';

      if (isArrow) {
        btn.classList.add('wd-hero-arrow');
        btn.style.setProperty('display', 'none', 'important');
      } else {
        // Clona o botao para remover event listeners antigos que travavam o carrossel
        const cleanBtn = btn.cloneNode(true);
        cleanBtn.classList.add('wd-hero-dot');
        btn.replaceWith(cleanBtn);
        dots.push(cleanBtn);
      }
    });

    if (dots.length > 0) {
      const dotsParent = dots[0].parentElement;
      if (dotsParent) {
        dotsParent.classList.add('wd-hero-dots-wrap');
        const bar = dotsParent.parentElement && dotsParent.parentElement !== carousel ? dotsParent.parentElement : dotsParent;
        bar.classList.add('wd-hero-controls');
      }
    }

    // 3. Localiza o contador superior (ex: 01 / 04)
    const counterEl = Array.from(carousel.querySelectorAll('span, div, p')).find((el) =>
      el.children.length === 0 && /^\s*0?\d\s*\/\s*0?\d\s*$/.test(el.textContent || '')
    );

    let currentIdx = slides.findIndex((s) => s.classList.contains('is-active') || s.classList.contains('active'));
    if (currentIdx < 0) currentIdx = 0;

    function renderSlide(index) {
      currentIdx = (index + slides.length) % slides.length;

      slides.forEach((s, idx) => {
        const active = idx === currentIdx;
        s.classList.toggle('is-active', active);
        s.classList.toggle('active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
      });

      dots.forEach((d, idx) => {
        const active = idx === currentIdx;
        d.classList.toggle('is-active', active);
        d.classList.toggle('active', active);
        d.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (counterEl) {
        const curStr = String(currentIdx + 1).padStart(2, '0');
        const totStr = String(slides.length).padStart(2, '0');
        counterEl.textContent = `${curStr} / ${totStr}`;
      }
    }

    // 4. Relogio exato de 5000ms (5 segundos cravados, sem pausa por hover)
    let timer = null;
    function resetClock() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        renderSlide(currentIdx + 1);
      }, 5000);
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        renderSlide(idx);
        resetClock();
      });
    });

    renderSlide(currentIdx);
    resetClock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startExactCarousel);
  } else {
    startExactCarousel();
  }
})();
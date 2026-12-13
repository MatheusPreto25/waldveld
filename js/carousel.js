(function () {
  function probeImage(candidates) {
    return new Promise((resolve) => {
      let idx = 0;
      function next() {
        if (idx >= candidates.length) return resolve(null);
        const url = candidates[idx++];
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = next;
        img.src = url;
      }
      next();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const profileImg = document.querySelector('.about-photo-img');
    const profilePlaceholder = document.querySelector('.about-photo-placeholder');
    if (profileImg) {
      const foundProfile = await probeImage(['img/foto-perfil.png', 'img/foto-perfil.jpg', 'img/foto-perfil.webp']);
      if (foundProfile) {
        profileImg.src = foundProfile;
        profileImg.style.display = 'block';
        if (profilePlaceholder) profilePlaceholder.style.display = 'none';
      }
    }

    const root = document.getElementById('wd-hero-carousel');
    const track = document.getElementById('wd-carousel-track');
    const dotsWrap = document.getElementById('wd-carousel-dots');
    const prevBtn = document.getElementById('wd-carousel-prev');
    const nextBtn = document.getElementById('wd-carousel-next');
    const counterEl = document.getElementById('wd-carousel-counter');
    if (!root || !track || !dotsWrap) return;

    const foundSlides = [];
    for (let i = 1; i <= 8; i++) {
      const url = await probeImage([
        `img/carrossel/slide-${i}.png`,
        `img/carrossel/slide-${i}.jpg`,
        `img/carrossel/slide-${i}.webp`
      ]);
      if (url) foundSlides.push({ url, index: i });
      else if (i > 3) break;
    }

    if (foundSlides.length === 0) return;

    track.innerHTML = foundSlides.map((s) => `
      <div class="wd-carousel-slide">
        <img src="${s.url}" alt="Destaque ${s.index} — Waldveld" loading="${s.index === 1 ? 'eager' : 'lazy'}">
      </div>
    `).join('');

    dotsWrap.innerHTML = foundSlides.map((s, idx) => `
      <button type="button" class="wd-carousel-dot ${idx === 0 ? 'is-active' : ''}" data-slide="${idx}" aria-label="Ir para imagem ${idx + 1}"></button>
    `).join('');

    let current = 0;
    const total = foundSlides.length;
    const dots = Array.from(dotsWrap.querySelectorAll('.wd-carousel-dot'));

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
      if (counterEl) {
        counterEl.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      }
    }

    goTo(0);
    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
    dots.forEach(d => d.addEventListener('click', () => goTo(Number(d.dataset.slide))));

    let touchStartX = null;
    root.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
      touchStartX = null;
    });

    let timer = setInterval(() => goTo(current + 1), 6500);
    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', () => {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 6500);
    });
  });
})();
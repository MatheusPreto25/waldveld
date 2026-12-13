(function () {
  function probe(urls) {
    return new Promise((resolve) => {
      let i = 0;
      function next() {
        if (i >= urls.length) return resolve(null);
        const u = urls[i++];
        const img = new Image();
        img.onload = () => resolve(u);
        img.onerror = next;
        img.src = u;
      }
      next();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const slots = document.querySelectorAll('[data-wd-logo]');
    if (!slots.length) return;

    const prefix = slots[0].getAttribute('data-prefix') || '';
    const found = await probe([
      prefix + 'img/logo/logo.png',
      prefix + 'img/logo/logo.svg',
      prefix + 'img/logo/logo.webp',
      prefix + 'img/logo/logo.jpg'
    ]);

    if (!found) return;
    slots.forEach((slot) => {
      const size = slot.getAttribute('data-size') || '44';
      slot.innerHTML = `<img src="${found}" alt="Logo Waldveld" class="brand-logo-img" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:50%;">`;
    });
  });
})();
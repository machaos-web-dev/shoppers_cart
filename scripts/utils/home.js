// Hero slideshow + tilted 3D product columns, built from the loaded products
export function initHome(products) {
  const items = products.filter(p => p.image);
  if (!items.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Background: each column holds its list twice so the loop has no seam
  const bg = document.getElementById('homeBg');
  bg.innerHTML = [0, 1, 2, 3, 4].map(col => {
    const list = Array.from({ length: 6 }, (_, i) => items[(col * 3 + i) % items.length]);
    const tiles = [...list, ...list]
      .map(p => `<div class="bg-tile"><img src="${p.image}" alt=""></div>`).join('');
    return `<div class="bg-col">${tiles}</div>`;
  }).join('');

  // Hero slideshow: cut-out PNGs look best, so use those first
  const cutouts = items.filter(p => p.image.endsWith('.png'));
  const picks = (cutouts.length ? cutouts : items).slice(-5).reverse();
  const wrap = document.getElementById('heroSlides');
  wrap.innerHTML = picks.map((p, i) => `
    <figure class="hero-slide${i ? '' : ' active'}">
      <img src="${p.image}" alt="${p.name}">
      <figcaption>${p.name}</figcaption>
    </figure>`).join('');

  if (still) return;
  let current = 0;
  setInterval(() => {
    const slides = wrap.children;
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 3000);
}

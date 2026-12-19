import { products, loadProductFetch } from "./data/Products.js";
import { cart, addToCart, updateCartUI } from "./data/cart.js";
import { cartFrontend } from "./utils/cartFrontend.js";
import { glowEffect } from "./utils/glare.js";
import { themeToggle } from "./utils/themeToggle.js";

import { withLoader } from "./utils/loader.js";
import { initHome } from "./utils/home.js";

const init = async () => {
  await withLoader(loadProductFetch);
  renderProductsField();
  initHome(products);
}

init();
function renderProductsField() {

  updateCartUI();
  /* ── RENDER SHOP GRID ── */
  let productHTML = ''
  products.forEach((p, i) => {
    if (i <= 7) {
      productHTML += `
    <div class="product-card">
      <div class="product-img-wrap">
        ${p.image
          ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
          : `<div class="img-placeholder">${p.name.charAt(0)}</div>`}
      </div>
      <div class="product-body">
        <p class="product-name">${p.name}</p>
        <p class="product-price">$${(p.price).toFixed(2)} <small>USD</small></p>
        <button class="add-btn js-add-btn" data-id="${p.id}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add to cart
        </button>
      </div>
    </div>
  `
    }
  })

  document.getElementById('shopGrid').innerHTML = productHTML;

  /* ── RENDER CAROUSEL ── */
  function renderCarousel() {
    const inner = document.getElementById('scrollInner');
    inner.innerHTML = products.map(p => `
    <div class="col-card">
      ${p.image
        ? `<img class="col-img" src="${p.image}" alt="${p.name}" loading="lazy">`
        : `<div class="col-img" style="display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:13px;">${p.name.charAt(0)}</div>`}
      <div class="col-info">
        <p class="col-name">${p.name}</p>
        <p class="col-price">$${(p.price).toFixed(2)} <small style="font-size:12px;color:var(--text-muted);font-family:'DM Sans',sans-serif;">USD</small></p>
      </div>
    </div>
  `).join('');
  }

  /* ── ADD TO CART ── */
  document.querySelectorAll('.js-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.id;
      addToCart(productId, btn)
    })
  })

  cartFrontend();

  document.querySelector('.js-contact-form').addEventListener('submit', handleSubmit);

  /* ── AUTO-SCROLL ── */
  let scrollPaused = false;
  let scrollRaf;
  const track = document.getElementById('scrollTrack');

  function autoScroll() {
    if (!scrollPaused && track) {
      track.scrollLeft += 0.7;
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth) track.scrollLeft = 0;
    }
    scrollRaf = requestAnimationFrame(autoScroll);
  }

  track.addEventListener('mouseenter', () => {
    scrollPaused = true;
    document.getElementById('scrollHint').textContent = '⏸ Paused — move mouse out to resume';
  });
  track.addEventListener('mouseleave', () => {
    scrollPaused = false;
    document.getElementById('scrollHint').textContent = '▶ Auto-scrolling — hover to pause';
  });

  // Drag scroll
  let isDrag = false, dragX, dragScroll;
  track.addEventListener('mousedown', e => { isDrag = true; dragX = e.pageX - track.offsetLeft; dragScroll = track.scrollLeft; });
  track.addEventListener('mouseup', () => { isDrag = false; });
  track.addEventListener('mouseleave', () => { isDrag = false; });
  track.addEventListener('mousemove', e => {
    if (!isDrag) return;
    e.preventDefault();
    track.scrollLeft = dragScroll - (e.pageX - track.offsetLeft - dragX) * 1.5;
  });

  /* ── NAV PILL ── */
  function updatePill(btn, animate = true) {
    const pill = document.getElementById('activePill');
    if (!animate) pill.style.transition = 'none';
    else pill.style.transition = 'transform 0.45s cubic-bezier(0.34,1.2,0.64,1), width 0.45s cubic-bezier(0.34,1.2,0.64,1)';
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updatePill(btn);
      const href = btn.dataset.href;
      if (href) document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Glare
  glowEffect();

  // Init pill position
  setTimeout(() => {
    const active = document.querySelector('.nav-btn.active');
    if (active) updatePill(active, false);
  }, 80);

  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-btn.active');
    if (active) updatePill(active, false);
  });

  /* ── THEME ── */
  themeToggle();

  /* ── HAMBURGER ── */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const drawerOverlay = document.getElementById('drawerOverlay');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    drawerOverlay.classList.toggle('open');
  });
  drawerOverlay.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    drawerOverlay.classList.remove('open');
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      drawerOverlay.classList.remove('open');
    });
  });

  /* ── CONTACT ── */
  function handleSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('.submit-btn');
    btn.textContent = '✓ Sent!';
    btn.style.background = '#4caf82';
    setTimeout(() => {
      btn.textContent = 'Send Message';
      btn.style.background = '';
      e.target.reset();
    }, 2500);
  }

  /* ── INIT ── */
  renderCarousel();
  requestAnimationFrame(autoScroll);
};
// scripts/spotlight.js — hero carousel logic

import { products } from '../data/Products.js';

const slidesContainer = document.getElementById('slidesContainer');
const detailsPanel = document.getElementById('detailsPanel');
const dotsContainer = document.getElementById('dotsContainer');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');

const SLIDE_DURATION = 3000;

let currentIndex = 0;
let autoPlayTimer = null;
let isPlaying = true;
let pausedByHover = false;

// ── RENDER ──────────────────────────────────────────────
function renderSpotlight() {
    slidesContainer.innerHTML = '';
    detailsPanel.innerHTML = '';
    dotsContainer.innerHTML = '';

    products.forEach((product, i) => {
        const isActive = i === 0;

        // Image slide
        const slide = document.createElement('div');
        slide.className = `product-slide${isActive ? ' active' : ''}`;
        slide.innerHTML = `
      <div class="product-image" style="background-image: url('${product.image}')"></div>
      ${product.tag ? `<div class="product-badge">${product.tag}</div>` : ''}
    `;
        slidesContainer.appendChild(slide);

        // Detail block (right panel)
        const detail = document.createElement('div');
        detail.className = `product-details${isActive ? ' active' : ''}`;
        detail.innerHTML = `
      <div class="product-category">${product.category}</div>
      <div class="product-title">${product.name}</div>
      <div class="details-divider"></div>
      <div class="product-description">${product.description}</div>
    `;
        detailsPanel.appendChild(detail);

        // Dot
        const dot = document.createElement('div');
        dot.className = `dot${isActive ? ' active' : ''}`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });
}

// ── NAVIGATION ──────────────────────────────────────────
function goToSlide(index) {
    document.querySelectorAll('.product-slide').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.product-details').forEach(d => d.classList.remove('active'));
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === index));

    document.querySelectorAll('.product-slide')[index].classList.add('active');
    document.querySelectorAll('.product-details')[index].classList.add('active');

    currentIndex = index;
    resetProgressBar();
}

function nextSlide() { goToSlide((currentIndex + 1) % products.length); }
function prevSlide() { goToSlide((currentIndex - 1 + products.length) % products.length); }

// ── AUTOPLAY ────────────────────────────────────────────
function startAutoPlay() {
    clearInterval(autoPlayTimer);
    autoPlayTimer = setInterval(nextSlide, SLIDE_DURATION);
    animateProgressBar();
}

function pauseAutoPlay(byHover = false) {
    if (byHover) pausedByHover = true;
    isPlaying = false;
    playPauseBtn.textContent = '▶';
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    progressBar.style.animation = 'none';
}

function resumeAutoPlay(fromHover = false) {
    if (fromHover && !pausedByHover) return;
    if (fromHover) pausedByHover = false;
    isPlaying = true;
    playPauseBtn.textContent = '⏸';
    startAutoPlay();
}

function toggleAutoPlay() {
    if (isPlaying) {
        pauseAutoPlay();
    } else {
        pausedByHover = false;
        resumeAutoPlay();
    }
}

// ── PROGRESS BAR ────────────────────────────────────────
function animateProgressBar() {
    progressBar.style.animation = 'none';
    progressBar.offsetHeight; // force reflow
    progressBar.style.animation = `shrink ${SLIDE_DURATION}ms linear forwards`;
}

function resetProgressBar() {
    if (!isPlaying) return;
    animateProgressBar();
}

// ── HOVER PAUSE ─────────────────────────────────────────
function setupHoverPause() {
    const container = document.querySelector('.spotlight-container');
    container.addEventListener('mouseenter', () => { if (isPlaying) pauseAutoPlay(true); });
    container.addEventListener('mouseleave', () => { if (!isPlaying && pausedByHover) resumeAutoPlay(true); });
}

// ── BUY BUTTONS ─────────────────────────────────────────
function setupBuyButtons() {
    detailsPanel.addEventListener('click', (e) => {
        if (!e.target.classList.contains('buy-btn')) return;
        const product = products.find(p => p.id == e.target.dataset.id);
        if (product) alert(`🛒 Added to cart: ${product.name}\nPrice: $${product.price}`);
    });
}

// ── INIT ────────────────────────────────────────────────
export function initSpotlight() {
    renderSpotlight();
    startAutoPlay();
    setupHoverPause();
    setupBuyButtons();

    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);
    playPauseBtn.addEventListener('click', toggleAutoPlay);
}

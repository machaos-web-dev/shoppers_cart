// scripts/grid.js — product grid + filter logic

import { products } from "../data/Products.js";
import { cart, addToCart, updateCartUI } from "../data/cart.js";


updateCartUI();
const gridEl = document.getElementById('productGrid');
const filterBar = document.getElementById('filterBar');

// ── RENDER GRID ───────────────────────────────────────────
function renderGrid() {
    gridEl.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.dataset.category = product.category;
        card.innerHTML = `
      <div class="card-image-wrap">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <button class="card-quick-add js-card-quick-add" data-id="${product.id}" title="Quick add">+</button>
      </div>
      <div class="card-body">
        <div class="card-category">${product.category}</div>
        <div class="card-name">${product.name}</div>
        <div class="card-desc">${product.description}</div>
        <div class="card-footer">
          <div class="card-price">$${(product.price).toFixed(2)} <small>USD</small></div>
          <button class="card-btn js-add-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    `;
        gridEl.appendChild(card);
    });
}

// ── RENDER FILTER TABS ────────────────────────────────────
function renderFilters() {
    const categories = ['All', ...new Set(products.map(p => p.category))];

    filterBar.innerHTML = '';
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `filter-btn${cat === 'All' ? ' active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => filterGrid(cat, btn));
        filterBar.appendChild(btn);
    });
}

// ── FILTER ────────────────────────────────────────────────
function filterGrid(category, activeBtn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    activeBtn.classList.add('active');

    document.querySelectorAll('.product-card').forEach(card => {
        const match = category === 'All' || card.dataset.category === category;
        card.classList.toggle('hidden', !match);
    });
}

// ── CART ACTIONS ──────────────────────────────────────────
function cardQuickAdd() {
    document.querySelectorAll('.js-card-quick-add').forEach((btn) => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.id;
            addToCart(productId)
        })
    })
};

function setupCartActions() {
    document.querySelectorAll('.js-add-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.id;
            addToCart(productId);
        })
    });
};

// ── INIT ──────────────────────────────────────────────────
export function initGrid() {
    renderGrid();
    renderFilters();
    cardQuickAdd();
    setupCartActions();
};

import { cart, changeQty, clearCart, removeItem } from './data/cart.js';

const SHIPPING = 12.00;
const DISCOUNT_CODES = {
  'SAVE10': 0.10,
  'GOLD20': 0.20,
  'MACHAOS': 0.40,
};

let appliedDiscount = 0;

// ── RENDER ORDER ITEMS ───────────────────────────────────
function renderItems() {
  const container = document.getElementById('orderItems');
  container.innerHTML = '';

  cart.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'order-item';
    el.innerHTML = `
      <img class="item-image" src="${item.image}" alt="${item.name}">
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-meta">${item.category}</div>
        <div class="item-qty">
          <button class="qty-btn js-qty-btn-minus" data-id="${item.id}">−</button>
          <span class="qty-count">${item.qty}</span>
          <button class="qty-btn js-qty-btn-add" data-id="${item.id}">+</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <div class="item-price">$${(parseFloat(item.price) * item.qty).toFixed(2)}</div>
        <button class="remove-btn js-remove-btn" data-id="${item.id}" title="Remove">✕ remove</button>
      </div>
    `;
    container.appendChild(el);
  });

  // minus qty button
  document.querySelectorAll('.js-qty-btn-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.id;
      changeQty(productId, -1);
      renderItems();
      renderTotals();
    });
  });

  // Add qty button
  document.querySelectorAll('.js-qty-btn-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.id;
      changeQty(productId, 1);
      renderItems();
      renderTotals();
    })
  })

  // Remove button
  document.querySelectorAll('.js-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.id;
      removeItem(productId);
      renderItems();
      renderTotals();
    });
  });
}

function calculateTotals() {
  const subtotal = cart.reduce((sum, i) => sum + parseFloat(i.price) * i.qty, 0);
  const discountAmt = subtotal * appliedDiscount;
  const totalPrice = subtotal - discountAmt + SHIPPING;
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);

  return { subtotal, discountAmt, totalPrice, totalQty }
}

// ── RENDER TOTALS ────────────────────────────────────────
function renderTotals() {

  const { subtotal, discountAmt, totalPrice } = calculateTotals();

  document.getElementById('subtotalVal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('shippingVal').textContent = `$${SHIPPING.toFixed(2)}`;
  document.getElementById('totalVal').textContent = `$${totalPrice.toFixed(2)}`;

  const discRow = document.getElementById('discountRow');
  if (appliedDiscount > 0) {
    discRow.style.display = 'flex';
    document.getElementById('discountVal').textContent = `−$${discountAmt.toFixed(2)}`;
  } else {
    discRow.style.display = 'none';
  }
}

// ── PROMO CODE ───────────────────────────────────────────
function setupPromo() {
  document.getElementById('applyPromo').addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();
    const promoMsg = document.getElementById('promoMsg');

    if (DISCOUNT_CODES[code] !== undefined) {
      appliedDiscount = DISCOUNT_CODES[code];
      promoMsg.textContent = `✓ ${Math.round(appliedDiscount * 100)}% discount applied!`;
      promoMsg.style.color = '#6ecc8a';
    } else {
      appliedDiscount = 0;
      promoMsg.textContent = 'Invalid promo code.';
      promoMsg.style.color = '#e06c6c';
    }
    renderTotals();
  });
}

// ── PAYMENT METHOD TOGGLE ────────────────────────────────
function setupPaymentToggle() {
  const methods = document.querySelectorAll('.pay-method');
  const cardFields = document.getElementById('cardFields');

  methods.forEach(btn => {
    btn.addEventListener('click', () => {
      methods.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // show card fields only for "card" method
      cardFields.style.display = btn.dataset.method === 'card' ? 'block' : 'none';
    });
  });
}

// ── FORM VALIDATION ──────────────────────────────────────
function validateForm() {
  const required = document.querySelectorAll('[data-required]');
  let valid = true;

  required.forEach(input => {
    if (!input.value.trim()) {
      input.style.borderColor = '#e06c6c';
      valid = false;
    } else {
      input.style.borderColor = '';
    }
  });

  return valid;
}

// ── PLACE ORDER ──────────────────────────────────────────
function setupPlaceOrder() {
  document.getElementById('placeOrderBtn').addEventListener('click', async () => {
    if (!validateForm()) {
      document.querySelector('[data-required]').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const orderNum = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const { totalPrice, totalQty } = calculateTotals();

    const orderData = {
      orderNum,
      items: cart,
      totalPrice,
      totalQty
    };

    const placeOrderBtn = document.getElementById('placeOrderBtn');
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = 'Placing order...';

    try {
      const response = await fetch('https://shoppers-cart-backend.onrender.com/jb/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) throw new Error('Order failed to save');

      const savedOrder = await response.json();
      console.log('Order saved:', savedOrder);

      document.getElementById('orderNum').textContent = orderNum;
      document.getElementById('successOverlay').classList.add('visible');

    } catch (err) {
      console.error('Checkout error:', err);
      alert('Something went wrong placing your order. Please try again.');
    } finally {
      placeOrderBtn.disabled = false;
      placeOrderBtn.textContent = 'Place Order';
    }
  });
}

// ── CARD NUMBER FORMATTING ───────────────────────────────
function setupCardFormatting() {
  const cardInput = document.getElementById('cardNumber');
  if (!cardInput) return;

  cardInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 16);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
  });

  document.getElementById('cardExpiry').addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 3) v = v.substring(0, 2) + '/' + v.substring(2);
    e.target.value = v;
  });

  document.getElementById('cardCvc').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
  });
};

function successBtn() {
  document.querySelector('.js-success-btn')
    .addEventListener('click', () => {
      clearCart()
    })
}

// ── INIT ─────────────────────────────────────────────────
function init() {
  renderItems();
  renderTotals();
  setupPromo();
  setupPaymentToggle();
  setupPlaceOrder();
  setupCardFormatting();
  successBtn();
}

init();

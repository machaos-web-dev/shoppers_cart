import { products } from "./Products.js";

export let cart = JSON.parse(localStorage.getItem('cart'));
if (!cart) {
    cart = [
        {
            id: "1",
            name: "Dusk Reading Lamp",
            image: "Images/Products/dusk-reading-lamp.jpg",
            category: "Home",
            price: 5,
            qty: 1
        },
        {
            id: "2",
            name: "Machaos white body spray",
            image: "Images/Products/White-Perfume.png",
            category: "Accessories",
            price: 49,
            qty: 2
        }
    ]
};

function saveToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart))
};

let setTimer;
let countDown = false;
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

export function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const existing = cart.find(c => c.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    showToast(`${product.name} Added`);
    saveToStorage();
    updateCartUI();
}

export function updateCartUI() {
    const badge = document.getElementById('cartBadge');
    const total = cart.reduce((s, c) => s + c.qty, 0);
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';

    const itemsEl = document.getElementById('cartItems');
    if (cart.length === 0) {
        itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
        document.getElementById('cartTotal').textContent = '$0 USD';
        return;
    }

    let cartHTML = '';


    cart.forEach((c) => {
        cartHTML += `
            <div class="cart-item" data-id="${c.id}">
                <div class="cart-item-img" style="display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:20px;">${c.name.charAt(0)}</div>
                <div class="cart-item-info">
                    <p class="cart-item-name">${c.name}</p>
                    <p class="cart-item-price">$${c.price * c.qty} USD</p>
                    <div class="cart-item-qty">
                        <button class="qty-btn js-qty-minus" data-id="${c.id}">−</button>
                        <span class="qty-num">${c.qty}</span>
                        <button class="qty-btn js-qty-add" data-id="${c.id}">+</button>
                    </div>
                </div>
                <button class="remove-btn js-remove-btn" data-id="${c.id}" title="Remove">✕</button>
            </div>
        `
    })
    itemsEl.innerHTML = cartHTML;

    const grandTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
    document.getElementById('cartTotal').textContent = `$${grandTotal} USD`;

    /* DECREASE EVENT LISTENER */
    document.querySelectorAll('.js-qty-minus').forEach((btn) => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.id;
            changeQty(productId, -1);
            updateCartUI();
        })
    })

    /* INCREASE EVENT LISTENER */
    document.querySelectorAll('.js-qty-add').forEach((btn) => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.id;
            changeQty(productId, 1);
            updateCartUI();
        })
    })

    /* REMOVE PRODUCT FROM CART */
    document.querySelectorAll('.js-remove-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.id;
            removeItem(productId);
            updateCartUI();
        })
    })
};

export function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    saveToStorage();
}

export function removeItem(id) {
    cart = cart.filter(c => c.id !== id);
    saveToStorage();
};

export function clearCart() {
    localStorage.removeItem('cart')
}
// ============================================
// APP.JS — APEX Fitness Studio
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // ============================================
  // TOAST SYSTEM
  // ============================================
  function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = {
      success: 'fa-circle-check',
      error: 'fa-circle-xmark',
      info: 'fa-circle-info',
      warning: 'fa-triangle-exclamation',
    };

    const toast = document.createElement('div');
    toast.classList.add('toast', `toast--${type}`);
    toast.innerHTML = `
      <i class="fa-solid ${icons[type]} toast-icon" aria-hidden="true"></i>
      <span class="toast-message">${message}</span>
      <button class="toast-close" aria-label="Close notification">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('toast--visible'));

    toast
      .querySelector('.toast-close')
      .addEventListener('click', () => removeToast(toast));
    setTimeout(() => removeToast(toast), 3500);
  }

  function removeToast(toast) {
    toast.classList.remove('toast--visible');
    toast.classList.add('toast--hiding');
    toast.addEventListener('transitionend', () => toast.remove(), {
      once: true,
    });
  }

  // ============================================
  // HAMBURGER MENU
  // ============================================
  const hamburgerBtn = document.getElementById('hamburger-menu');
  const navList = document.getElementById('nav-list');

  if (hamburgerBtn && navList) {
    const icon = hamburgerBtn.querySelector('i');
    hamburgerBtn.addEventListener('click', () => {
      navList.classList.toggle('active');
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-xmark');
    });
  }

  // ============================================
  // CART — UTILITIES
  // ============================================
  function getCart() {
    return JSON.parse(sessionStorage.getItem('apexCart')) || [];
  }

  function saveCart(cart) {
    sessionStorage.setItem('apexCart', JSON.stringify(cart));
    updateCartBadge();
  }

  function getCartTotal(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  // Badge del botón View Cart
  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    if (total > 0) {
      badge.textContent = total;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // Inicializar badge al cargar
  updateCartBadge();

  // ============================================
  // CART — RENDER DRAWER
  // ============================================
  function renderCart() {
    const cart = getCart();
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total');

    if (!cartItemsEl) return;

    cartItemsEl.innerHTML = '';

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <li class="cart-empty">
          <i class="fa-solid fa-dumbbell" aria-hidden="true"></i>
          <p>Your cart is empty.</p>
          <span>Add a plan to get started.</span>
        </li>
      `;
      if (cartTotalEl) cartTotalEl.textContent = '$0.00';
      return;
    }

    cart.forEach((item, index) => {
      const li = document.createElement('li');
      li.classList.add('cart-item');
      li.innerHTML = `
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">$${(item.price * item.qty).toFixed(
            2
          )}/mo</span>
        </div>
        <div class="cart-item-controls">
          <button class="btn-qty" data-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span class="cart-item-qty" aria-label="Quantity">${item.qty}</span>
          <button class="btn-qty" data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
          <button class="btn-remove" data-index="${index}" aria-label="Remove ${
        item.name
      }">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </div>
      `;
      cartItemsEl.appendChild(li);
    });

    if (cartTotalEl) {
      cartTotalEl.textContent = `$${getCartTotal(cart).toFixed(2)}`;
    }

    // Controles de cantidad
    cartItemsEl.querySelectorAll('.btn-qty').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cart = getCart();
        const index = parseInt(btn.dataset.index);

        if (btn.dataset.action === 'increase') {
          cart[index].qty += 1;
        } else {
          cart[index].qty -= 1;
          if (cart[index].qty <= 0) cart.splice(index, 1);
        }

        saveCart(cart);
        renderCart();
      });
    });

    // Eliminar item
    cartItemsEl.querySelectorAll('.btn-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cart = getCart();
        const name = cart[parseInt(btn.dataset.index)].name;
        cart.splice(parseInt(btn.dataset.index), 1);
        saveCart(cart);
        renderCart();
        showToast(`"${name}" removed from cart.`, 'info');
      });
    });
  }

  // ============================================
  // CART — ADD TO CART
  // ============================================
  document.querySelectorAll('.add-to-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const planName = btn.dataset.plan;
      const price = parseFloat(btn.dataset.price);
      const cart = getCart();
      const existing = cart.find((item) => item.name === planName);

      if (existing) {
        existing.qty += 1;
        showToast(`"${planName}" quantity updated.`, 'info');
      } else {
        cart.push({ name: planName, price, qty: 1 });
        showToast(`"${planName}" added to your cart!`, 'success');
      }

      saveCart(cart);
    });
  });

  // ============================================
  // CART DRAWER — OPEN / CLOSE
  // ============================================
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const viewCartBtn = document.getElementById('view-cart-btn');
  const closeCartIcon = document.getElementById('close-cart-icon');

  function openCart() {
    renderCart();
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    closeCartIcon.focus();
  }

  function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
    if (viewCartBtn) viewCartBtn.focus();
  }

  if (viewCartBtn) viewCartBtn.addEventListener('click', openCart);
  if (closeCartIcon) closeCartIcon.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Cerrar con tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer?.classList.contains('active')) {
      closeCart();
    }
  });

  // ============================================
  // CART — PROCESS ORDER
  // ============================================
  const processOrderBtn = document.getElementById('process-order');

  if (processOrderBtn) {
    processOrderBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) {
        showToast('Your cart is empty!', 'warning');
        return;
      }
      sessionStorage.removeItem('apexCart');
      updateCartBadge();
      closeCart();
      showToast('Thank you for your order! Welcome to APEX.', 'success');
      renderCart();
    });
  }

  // ============================================
  // CART — CLEAR CART
  // ============================================
  const clearCartBtn = document.getElementById('clear-cart');

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) {
        showToast('Cart is already empty.', 'info');
        return;
      }
      sessionStorage.removeItem('apexCart');
      updateCartBadge();
      showToast('Cart cleared.', 'info');
      renderCart();
    });
  }

  // ============================================
  // SUBSCRIBE — FOOTER
  // ============================================
  const subscribeBtn = document.getElementById('subscribe-btn');
  const footerEmailInput = document.getElementById('footer-email');

  if (subscribeBtn && footerEmailInput) {
    subscribeBtn.addEventListener('click', () => {
      const email = footerEmailInput.value.trim();
      if (!email) {
        showToast('Please enter your email address.', 'warning');
        footerEmailInput.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address.', 'error');
        footerEmailInput.focus();
        return;
      }
      footerEmailInput.value = '';
      showToast('Thank you for subscribing!', 'success');
    });
  }
});

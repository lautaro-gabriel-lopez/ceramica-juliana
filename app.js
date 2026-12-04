/**
 * Cerámica Juliana - Tienda
 * Catálogo, carrito y checkout por WhatsApp (pago por transferencia)
 * ===========================================
 * CONFIGURACIÓN RÁPIDA (editar acá):
 * - WHATSAPP_NUMBER: número con código de país, sin + ni espacios (Argentina: 549 + área + número)
 * - TRANSFER_ALIAS / TRANSFER_HOLDER: datos para la transferencia
 * - PRODUCTS: catálogo (nombre, precio, categoría, imagen, descripción)
 */
(function () {
  'use strict';

  // =========================
  // CONFIGURACIÓN
  // =========================
  const WHATSAPP_NUMBER = '542954642266'; // WhatsApp de Cerámica Juliana
  const TRANSFER_ALIAS = 'daniela.141.cobre.mp';
  const TRANSFER_HOLDER = 'Daniela Stiep';
  const TRANSFER_BANK = 'Mercado Pago';
  const INSTAGRAM_URL = 'https://www.instagram.com/ceramicajulianaok/';
  const STORAGE_KEY = 'cj_cart_v1';

  // Precios en ARS. Usá null si querés mostrar "Consultar precio".
  // Fotos: de ejemplo (Unsplash) hasta tener fotos propias en /assets/.
  const PRODUCTS = [
    {
      id: 'taza-rustica',
      name: 'Taza rústica',
      category: 'Tazas',
      price: 8500,
      image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Taza de cerámica artesanal sobre una mesa',
      description: 'Taza de cerámica hecha a mano, ideal para el café o el té de todos los días.',
      badge: 'Artesanal'
    },
    {
      id: 'bowl-desayuno',
      name: 'Bowl de desayuno',
      category: 'Bowls',
      price: 9500,
      image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Bowl de cerámica artesanal',
      description: 'Bowl cómodo y profundo para desayunos, frutas o sopas.',
      badge: 'Artesanal'
    },
    {
      id: 'mate-ceramica',
      name: 'Mate de cerámica',
      category: 'Mates',
      price: 12000,
      image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Pieza de cerámica artesanal con esmalte',
      description: 'Mate de cerámica con esmalte a mano. Cada pieza es única.',
      badge: 'Favorito'
    },
    {
      id: 'plato-playo',
      name: 'Plato playo',
      category: 'Platos',
      price: 10500,
      image: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Plato de cerámica artesanal',
      description: 'Plato de cerámica para acompañar tus comidas con un toque artesanal.',
      badge: 'Artesanal'
    },
    {
      id: 'jarron-deco',
      name: 'Jarrón decorativo',
      category: 'Deco',
      price: 18000,
      image: 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Jarrón de cerámica artesanal',
      description: 'Jarrón hecho a mano para darle calidez a cualquier rincón.',
      badge: 'Pieza única'
    },
    {
      id: 'maceta-chica',
      name: 'Maceta chica',
      category: 'Deco',
      price: 7500,
      image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Maceta de cerámica con planta',
      description: 'Maceta de cerámica ideal para suculentas o pequeñas plantas.',
      badge: 'Artesanal'
    },
    {
      id: 'cuenco-snack',
      name: 'Cuenco',
      category: 'Bowls',
      price: 7800,
      image: 'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Cuenco de cerámica artesanal',
      description: 'Cuenco versátil para snacks, salsas o lo que quieras.',
      badge: 'Artesanal'
    },
    {
      id: 'pieza-especial',
      name: 'Pieza personalizada',
      category: 'A pedido',
      price: null,
      image: 'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=800&h=1000&q=80',
      alt: 'Piezas de cerámica artesanal en un taller',
      description: '¿Tenés una idea en mente? Consultanos por piezas personalizadas.',
      badge: 'A pedido'
    }
  ];

  // =========================
  // ESTADO
  // =========================
  let cart = loadCart();
  let activeCategory = 'Todos';
  let lastFocusedBeforeModal = null;
  let toastTimer = null;

  // =========================
  // UTILIDADES
  // =========================
  function formatPrice(value) {
    if (value === null || value === undefined || value === '') return 'Consultar';
    const num = Number(value);
    if (Number.isNaN(num)) return 'Consultar';
    return '$' + num.toLocaleString('es-AR');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getProduct(id) {
    return PRODUCTS.find(function (p) { return p.id === id; });
  }

  function cartCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (sum, item) {
      const product = getProduct(item.id);
      if (!product || product.price === null) return sum;
      return sum + (product.price * item.qty);
    }, 0);
  }

  function hasUnpricedItems() {
    return cart.some(function (item) {
      const product = getProduct(item.id);
      return product && product.price === null;
    });
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && typeof item.id === 'string' && Number.isFinite(item.qty) && item.qty > 0;
        })
        .map(function (item) {
          return { id: item.id, qty: Math.min(99, Math.floor(item.qty)) };
        })
        .filter(function (item) { return getProduct(item.id); });
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      // localStorage no disponible: el carrito funciona igual en memoria
    }
  }

  function showToast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2400);
  }

  // =========================
  // RENDER: CATÁLOGO
  // =========================
  function getCategories() {
    const cats = [];
    PRODUCTS.forEach(function (p) {
      if (cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    return ['Todos'].concat(cats);
  }

  function renderFilters() {
    const container = document.getElementById('filters');
    const categories = getCategories();
    container.innerHTML = categories.map(function (cat) {
      const active = cat === activeCategory ? ' is-active' : '';
      return '<button class="filter-btn' + active + '" data-category="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</button>';
    }).join('');

    container.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-category');
        renderFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const grid = document.getElementById('productGrid');
    const items = activeCategory === 'Todos'
      ? PRODUCTS
      : PRODUCTS.filter(function (p) { return p.category === activeCategory; });

    grid.innerHTML = items.map(function (p) {
      const inCart = cart.find(function (c) { return c.id === p.id; });
      const btnLabel = inCart ? 'Agregado ✓' : (p.price === null ? 'Consultar' : 'Agregar');
      const btnClass = inCart ? 'add-btn is-added' : 'add-btn';
      const priceLabel = p.price === null ? 'Consultar precio' : formatPrice(p.price);
      const priceClass = p.price === null ? 'product-price is-consult' : 'product-price';

      return (
        '<article class="product-card" data-id="' + escapeHtml(p.id) + '">' +
          '<div class="product-media">' +
            (p.badge ? '<span class="product-badge">' + escapeHtml(p.badge) + '</span>' : '') +
            '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.alt) + '" loading="lazy" width="800" height="1000">' +
          '</div>' +
          '<p class="product-category">' + escapeHtml(p.category) + '</p>' +
          '<h3 class="product-name">' + escapeHtml(p.name) + '</h3>' +
          '<p class="product-desc">' + escapeHtml(p.description) + '</p>' +
          '<div class="product-bottom">' +
            '<span class="' + priceClass + '">' + escapeHtml(priceLabel) + '</span>' +
            '<button class="' + btnClass + '" data-add="' + escapeHtml(p.id) + '" aria-label="Agregar ' + escapeHtml(p.name) + ' al carrito">' + btnLabel + '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCart(btn.getAttribute('data-add'));
      });
    });
  }

  // =========================
  // CARRITO: LÓGICA
  // =========================
  function addToCart(productId) {
    const product = getProduct(productId);
    if (!product) return;

    const existing = cart.find(function (item) { return item.id === productId; });
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    renderCartBadge();
    renderCart();
    renderProducts(); // actualiza estado del botón
    showToast(product.name + ' se agregó al carrito');
    pulseCartBadge();
  }

  function setQty(productId, nextQty) {
    const item = cart.find(function (c) { return c.id === productId; });
    if (!item) return;
    if (nextQty <= 0) {
      cart = cart.filter(function (c) { return c.id !== productId; });
    } else {
      item.qty = Math.min(99, nextQty);
    }
    saveCart();
    renderCartBadge();
    renderCart();
    renderProducts();
    renderCheckoutSummary();
  }

  function removeFromCart(productId) {
    cart = cart.filter(function (c) { return c.id !== productId; });
    saveCart();
    renderCartBadge();
    renderCart();
    renderProducts();
    renderCheckoutSummary();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCartBadge();
    renderCart();
    renderProducts();
    renderCheckoutSummary();
  }

  // =========================
  // RENDER: CARRITO
  // =========================
  function renderCartBadge() {
    const count = cartCount();
    const badge = document.getElementById('cartCount');
    badge.textContent = count;
    badge.classList.toggle('is-empty', count === 0);
  }

  function pulseCartBadge() {
    const badge = document.getElementById('cartCount');
    badge.classList.remove('pop');
    // force reflow
    void badge.offsetWidth;
    badge.classList.add('pop');
  }

  function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (cart.length === 0) {
      container.innerHTML =
        '<div class="cart-empty">' +
          '<div class="cart-empty-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1"><path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8z"/></svg>' +
          '</div>' +
          '<p class="cart-empty-title">Tu carrito está vacío</p>' +
          '<p class="cart-empty-text">Sumá piezas del catálogo y armá tu pedido.</p>' +
        '</div>';
      totalEl.textContent = '$0';
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = '0.6';
      checkoutBtn.style.cursor = 'not-allowed';
      return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '';
    checkoutBtn.style.cursor = '';

    container.innerHTML = cart.map(function (item) {
      const product = getProduct(item.id);
      if (!product) return '';
      const lineTotal = product.price === null ? null : product.price * item.qty;
      const lineLabel = lineTotal === null ? 'Consultar' : formatPrice(lineTotal);
      const unitLabel = product.price === null ? 'Consultar precio' : formatPrice(product.price) + ' c/u';

      return (
        '<div class="cart-item">' +
          '<img class="cart-item-img" src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" loading="lazy">' +
          '<div class="cart-item-info">' +
            '<p class="cart-item-name">' + escapeHtml(product.name) + '</p>' +
            '<p class="cart-item-price">' + escapeHtml(unitLabel) + '</p>' +
            '<div class="cart-qty" aria-label="Cantidad">' +
              '<button class="qty-btn" data-qty-dec="' + escapeHtml(product.id) + '" aria-label="Reducir cantidad de ' + escapeHtml(product.name) + '">−</button>' +
              '<span class="qty-num">' + item.qty + '</span>' +
              '<button class="qty-btn" data-qty-inc="' + escapeHtml(product.id) + '" aria-label="Aumentar cantidad de ' + escapeHtml(product.name) + '">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item-right">' +
            '<span class="cart-item-line">' + escapeHtml(lineLabel) + '</span>' +
            '<button class="cart-remove" data-remove="' + escapeHtml(product.id) + '" aria-label="Quitar ' + escapeHtml(product.name) + '">Quitar</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    // Eventos qty / remove
    container.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-qty-dec');
        const item = cart.find(function (c) { return c.id === id; });
        if (item) setQty(id, item.qty - 1);
      });
    });
    container.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-qty-inc');
        const item = cart.find(function (c) { return c.id === id; });
        if (item) setQty(id, item.qty + 1);
      });
    });
    container.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeFromCart(btn.getAttribute('data-remove'));
      });
    });

    const total = cartTotal();
    const suffix = hasUnpricedItems() ? ' + a consultar' : '';
    totalEl.textContent = formatPrice(total) + suffix;
  }

  // =========================
  // UI: DRAWER / MODAL
  // =========================
  function openCart() {
    const overlay = document.getElementById('cartOverlay');
    lastFocusedBeforeModal = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    renderCart();
    requestAnimationFrame(function () {
      const close = document.getElementById('cartClose');
      if (close) close.focus();
    });
  }

  function closeCart() {
    const overlay = document.getElementById('cartOverlay');
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    if (!isCheckoutOpen()) document.body.classList.remove('modal-open');
    restoreFocus();
  }

  function isCheckoutOpen() {
    return document.getElementById('checkoutOverlay').classList.contains('is-open');
  }

  function openCheckout() {
    if (cart.length === 0) {
      showToast('Tu carrito está vacío.');
      return;
    }
    closeCart();
    const overlay = document.getElementById('checkoutOverlay');
    lastFocusedBeforeModal = document.getElementById('cartTrigger');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    renderCheckoutSummary();
    clearFormError();
    requestAnimationFrame(function () {
      const name = document.getElementById('customerName');
      if (name) name.focus();
    });
  }

  function closeCheckout() {
    const overlay = document.getElementById('checkoutOverlay');
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    restoreFocus();
  }

  function restoreFocus() {
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
      lastFocusedBeforeModal = null;
    }
  }

  function bindOverlayClose(overlayId, closeFn) {
    const overlay = document.getElementById(overlayId);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeFn();
    });
  }

  // =========================
  // CHECKOUT
  // =========================
  function renderCheckoutSummary() {
    const container = document.getElementById('checkoutSummary');
    const totalEl = document.getElementById('checkoutTotal');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = '<p style="font-size:14px;color:#6A665F;">No hay productos en el carrito.</p>';
      totalEl.textContent = '$0';
      return;
    }

    container.innerHTML = cart.map(function (item) {
      const product = getProduct(item.id);
      if (!product) return '';
      const lineTotal = product.price === null ? null : product.price * item.qty;
      const lineLabel = lineTotal === null ? 'Consultar' : formatPrice(lineTotal);
      return (
        '<div class="summary-item">' +
          '<span class="summary-item-name">' + escapeHtml(product.name) + ' <span class="summary-item-qty">x' + item.qty + '</span></span>' +
          '<span class="summary-item-price">' + escapeHtml(lineLabel) + '</span>' +
        '</div>'
      );
    }).join('');

    const total = cartTotal();
    const suffix = hasUnpricedItems() ? ' + a consultar' : '';
    totalEl.textContent = formatPrice(total) + suffix;
  }

  function clearFormError() {
    const el = document.getElementById('formError');
    if (el) el.textContent = '';
  }

  function showFormError(msg) {
    const el = document.getElementById('formError');
    if (el) el.textContent = msg;
  }

  function buildWhatsAppMessage(data) {
    const lines = [];
    lines.push('Hola! Quiero hacer un pedido en Cerámica Juliana.');
    lines.push('');
    lines.push('*Pedido:*');
    cart.forEach(function (item) {
      const product = getProduct(item.id);
      if (!product) return;
      const lineTotal = product.price === null ? null : product.price * item.qty;
      const pricePart = lineTotal === null ? 'consultar precio' : formatPrice(lineTotal);
      lines.push('- ' + product.name + ' x' + item.qty + ' — ' + pricePart);
    });

    const total = cartTotal();
    const totalSuffix = hasUnpricedItems() ? ' + a consultar' : '';
    lines.push('');
    lines.push('*Total:* ' + formatPrice(total) + totalSuffix);
    lines.push('');
    lines.push('*Nombre:* ' + data.name);
    if (data.phone) lines.push('*Teléfono:* ' + data.phone);
    lines.push('*Entrega:* ' + data.delivery);
    if (data.note) lines.push('*Nota:* ' + data.note);
    lines.push('');
    lines.push('*Pago por transferencia*');
    lines.push('Alias: ' + TRANSFER_ALIAS);
    lines.push('Titular: ' + TRANSFER_HOLDER + ' (' + TRANSFER_BANK + ')');
    lines.push('');
    lines.push('Aguardo confirmación. Gracias!');

    return lines.join('\n');
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    clearFormError();

    if (cart.length === 0) {
      showFormError('Tu carrito está vacío. Agregá productos antes de confirmar.');
      return;
    }

    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const delivery = document.getElementById('deliveryMethod').value;
    const note = document.getElementById('orderNote').value.trim();

    if (!name) {
      showFormError('Por favor, ingresá tu nombre.');
      document.getElementById('customerName').focus();
      return;
    }

    if (!WHATSAPP_NUMBER || /X{3,}|0{7,}/.test(WHATSAPP_NUMBER) === false && WHATSAPP_NUMBER === '5491100000000') {
      // Número placeholder: avisamos pero dejamos continuar (útil para pruebas)
      // Se abre WhatsApp igual; el usuario puede configurar el número luego.
    }

    const message = buildWhatsAppMessage({
      name: name,
      phone: phone,
      delivery: delivery,
      note: note
    });

    const url = 'https://wa.me/' + encodeURIComponent(WHATSAPP_NUMBER) + '?text=' + encodeURIComponent(message);

    // Abrir WhatsApp
    window.open(url, '_blank', 'noopener');

    showToast('Se abrió WhatsApp con tu pedido. ¡Gracias!');
    // No vaciamos el carrito automáticamente por si el usuario vuelve.
  }

  function copyAlias() {
    const alias = TRANSFER_ALIAS;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(alias).then(function () {
        showToast('Alias copiado: ' + alias);
      }).catch(function () {
        fallbackCopy(alias);
      });
    } else {
      fallbackCopy(alias);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Alias copiado: ' + text);
    } catch (e) {
      showToast('Alias: ' + text);
    }
    document.body.removeChild(ta);
  }

  // =========================
  // INICIALIZACIÓN
  // =========================
  function bindEvents() {
    document.getElementById('cartTrigger').addEventListener('click', openCart);
    document.getElementById('cartClose').addEventListener('click', closeCart);
    document.getElementById('cartContinue').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
    document.getElementById('checkoutClose').addEventListener('click', closeCheckout);
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckoutSubmit);
    document.getElementById('copyAliasBtn').addEventListener('click', copyAlias);

    bindOverlayClose('cartOverlay', closeCart);
    bindOverlayClose('checkoutOverlay', closeCheckout);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (isCheckoutOpen()) {
          closeCheckout();
          return;
        }
        const cartOverlay = document.getElementById('cartOverlay');
        if (cartOverlay.classList.contains('is-open')) {
          closeCart();
        }
      }
    });
  }

  function setStaticInfo() {
    const year = document.getElementById('footerYear');
    if (year) year.textContent = new Date().getFullYear();

    const alias = document.getElementById('aliasValue');
    if (alias) alias.textContent = TRANSFER_ALIAS;

    // Mostrar aviso si el número de WhatsApp no está configurado
    const hint = document.querySelector('.form-hint');
    if (hint && WHATSAPP_NUMBER === '5491100000000') {
      hint.textContent = 'Se va a abrir WhatsApp con el mensaje listo. (Falta configurar el número real en app.js).';
    }
  }

  function init() {
    setStaticInfo();
    renderFilters();
    renderProducts();
    renderCartBadge();
    renderCart();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

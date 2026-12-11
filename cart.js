// ============================================================
// LOCIONES EXCLUSIVAS — Carrito de Compras Persistente + WhatsApp
// ============================================================

(function () {
  'use strict';

  const WHATSAPP_PHONE = '573046640221';
  const STORAGE_KEY = 'lociones_exclusivas_cart_v1';

  let memoryCart = [];

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return memoryCart;
    }
  }

  function saveCart(items) {
    memoryCart = items;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {
      // Ignore storage quota or private-mode errors; memoryCart still works.
    }
  }

  function formatCOP(num) {
    return '$' + num.toLocaleString('es-CO');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeItemId(item) {
    return [item.name, item.category, item.pres]
      .map(s => String(s || '').trim().toLowerCase())
      .join('__');
  }

  function buildWhatsAppMessage(items, note) {
    const lines = ['¡Hola! Quiero realizar el siguiente pedido:'];
    lines.push('');

    let totalUnits = 0;
    let pricedSubtotal = 0;
    let unpricedCount = 0;

    items.forEach((item, idx) => {
      const qty = Math.max(1, parseInt(item.qty, 10) || 1);
      totalUnits += qty;

      let linePrice = item.priceLabel || 'Consultar';
      if (typeof item.unitPrice === 'number' && !isNaN(item.unitPrice)) {
        const lineTotal = item.unitPrice * qty;
        pricedSubtotal += lineTotal;
        linePrice = formatCOP(lineTotal);
      } else {
        unpricedCount += qty;
      }

      const meta = [item.category, item.pres].filter(Boolean).join(' · ');
      lines.push(`${idx + 1}. *${item.name}* (${meta}) x${qty} — ${linePrice}`);
    });

    lines.push('');
    lines.push(`*Total de unidades:* ${totalUnits}`);

    if (pricedSubtotal > 0 && unpricedCount === 0) {
      lines.push(`*Total estimado:* ${formatCOP(pricedSubtotal)}`);
    } else if (pricedSubtotal > 0 && unpricedCount > 0) {
      lines.push(`*Subtotal con precio fijo:* ${formatCOP(pricedSubtotal)} (+ ${unpricedCount} por cotizar)`);
    } else {
      lines.push('*Precio:* Por confirmar / cotizar');
    }

    const cleanNote = (note || '').trim();
    if (cleanNote) {
      lines.push(`*Nota / Datos:* ${cleanNote}`);
    }

    return lines.join('\n');
  }

  function initCartUI() {
    // 1. Botón de carrito en el header (.header-actions)
    const headerActions = document.querySelector('.header-actions');
    let headerCartBtn = null;
    if (headerActions && !document.getElementById('headerCartBtn')) {
      headerCartBtn = document.createElement('button');
      headerCartBtn.type = 'button';
      headerCartBtn.id = 'headerCartBtn';
      headerCartBtn.className = 'header-cart-btn';
      headerCartBtn.setAttribute('aria-label', 'Abrir carrito de compras');
      headerCartBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <span class="header-cart-label">Carrito</span>
        <span class="cart-badge" data-cart-count>0</span>
      `;
      headerActions.insertBefore(headerCartBtn, headerActions.firstChild);
    }

    // 2. Botón flotante de carrito (abajo a la izquierda, sin estorbar WhatsApp)
    let floatCartBtn = document.getElementById('cartFloatBtn');
    if (!floatCartBtn) {
      floatCartBtn = document.createElement('button');
      floatCartBtn.type = 'button';
      floatCartBtn.id = 'cartFloatBtn';
      floatCartBtn.className = 'cart-float';
      floatCartBtn.setAttribute('aria-label', 'Ver carrito de compras');
      floatCartBtn.title = 'Ver carrito de compras';
      floatCartBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <span class="cart-float-badge" data-cart-count>0</span>
      `;
      document.body.appendChild(floatCartBtn);
    }

    // 3. Drawer lateral del carrito
    let drawerBackdrop = document.getElementById('cartDrawerBackdrop');
    if (!drawerBackdrop) {
      drawerBackdrop = document.createElement('div');
      drawerBackdrop.id = 'cartDrawerBackdrop';
      drawerBackdrop.className = 'cart-drawer-backdrop';
      drawerBackdrop.setAttribute('role', 'dialog');
      drawerBackdrop.setAttribute('aria-modal', 'true');
      drawerBackdrop.setAttribute('aria-labelledby', 'cartDrawerTitle');
      drawerBackdrop.innerHTML = `
        <aside class="cart-drawer" id="cartDrawer">
          <div class="cart-drawer-header">
            <div>
              <span class="cart-drawer-eyebrow">Tu Selección</span>
              <h2 class="cart-drawer-title" id="cartDrawerTitle">Carrito de Compras</h2>
            </div>
            <button type="button" class="cart-close-btn" id="cartCloseBtn" aria-label="Cerrar carrito">✕</button>
          </div>

          <div class="cart-drawer-body" id="cartDrawerBody"></div>

          <div class="cart-drawer-footer" id="cartDrawerFooter">
            <div class="cart-note-wrap">
              <label for="cartOrderNote" class="cart-note-label">Nombre o nota para tu pedido (opcional)</label>
              <input type="text" id="cartOrderNote" class="cart-note-input" placeholder="Ej: Juan Pérez · Medellín / Para regalo">
            </div>

            <div class="cart-summary">
              <div class="cart-summary-row">
                <span>Unidades</span>
                <strong id="cartTotalUnits">0</strong>
              </div>
              <div class="cart-summary-row cart-summary-total">
                <span>Subtotal estimado</span>
                <strong id="cartTotalPrice">$0</strong>
              </div>
            </div>

            <a href="#" target="_blank" rel="noopener" class="cart-checkout-btn" id="cartCheckoutBtn">
              <span>💬</span>
              <span>Finalizar compra por WhatsApp</span>
            </a>
            <button type="button" class="cart-clear-btn" id="cartClearBtn">Vaciar carrito</button>
          </div>
        </aside>
      `;
      document.body.appendChild(drawerBackdrop);
    }

    // 4. Toast de confirmación
    let toast = document.getElementById('cartToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cartToast';
      toast.className = 'cart-toast';
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = `
        <span class="cart-toast-text" id="cartToastText">Agregado al carrito</span>
        <button type="button" class="cart-toast-action" id="cartToastOpenBtn">Ver carrito</button>
      `;
      document.body.appendChild(toast);
    }

    const bodyEl       = document.getElementById('cartDrawerBody');
    const footerEl     = document.getElementById('cartDrawerFooter');
    const closeBtn     = document.getElementById('cartCloseBtn');
    const totalUnitsEl = document.getElementById('cartTotalUnits');
    const totalPriceEl = document.getElementById('cartTotalPrice');
    const checkoutBtn  = document.getElementById('cartCheckoutBtn');
    const clearBtn     = document.getElementById('cartClearBtn');
    const noteInput    = document.getElementById('cartOrderNote');
    const toastTextEl  = document.getElementById('cartToastText');
    const toastOpenBtn = document.getElementById('cartToastOpenBtn');

    let toastTimer = null;

    function showToast(productName) {
      toastTextEl.textContent = `✓ ${productName} agregado al carrito`;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 3400);
    }

    function updateBadges(items) {
      const count = items.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 1), 0);
      document.querySelectorAll('[data-cart-count]').forEach(el => {
        el.textContent = String(count);
        el.classList.toggle('is-empty', count === 0);
      });
      if (floatCartBtn) {
        floatCartBtn.classList.toggle('has-items', count > 0);
      }
      if (headerCartBtn) {
        headerCartBtn.classList.toggle('has-items', count > 0);
      }
    }

    function renderDrawer() {
      const items = loadCart();
      updateBadges(items);

      if (items.length === 0) {
        bodyEl.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon">🛍️</div>
            <h3>Tu carrito está vacío</h3>
            <p>Agrega las lociones que te gusten de Caballero, Dama o Lociones 1.1 y al final envíanos todo el pedido en un solo mensaje de WhatsApp.</p>
          </div>
        `;
        footerEl.style.display = 'none';
        return;
      }

      footerEl.style.display = '';

      let totalUnits = 0;
      let pricedSubtotal = 0;
      let unpricedCount = 0;

      bodyEl.innerHTML = items.map(item => {
        const qty = Math.max(1, parseInt(item.qty, 10) || 1);
        totalUnits += qty;

        let linePriceText = item.priceLabel || 'Consultar';
        if (typeof item.unitPrice === 'number' && !isNaN(item.unitPrice)) {
          const lineTotal = item.unitPrice * qty;
          pricedSubtotal += lineTotal;
          linePriceText = formatCOP(lineTotal);
        } else {
          unpricedCount += qty;
        }

        const unitText = (typeof item.unitPrice === 'number' && !isNaN(item.unitPrice))
          ? `${formatCOP(item.unitPrice)} c/u`
          : (item.priceLabel || 'Consultar');

        return `
          <div class="cart-item" data-cart-id="${escapeHtml(item.id)}">
            <img src="${escapeHtml(item.imgSrc || 'assets/frasco.jpg')}" alt="${escapeHtml(item.name)}" class="cart-item-img">
            <div class="cart-item-info">
              <div class="cart-item-name">${escapeHtml(item.name)}</div>
              <div class="cart-item-meta">${escapeHtml([item.category, item.pres].filter(Boolean).join(' · '))}</div>
              <div class="cart-item-unit">${escapeHtml(unitText)}</div>
              <div class="cart-item-controls">
                <div class="cart-qty-box">
                  <button type="button" class="cart-qty-btn js-cart-dec" aria-label="Disminuir cantidad">−</button>
                  <span class="cart-qty-val">${qty}</span>
                  <button type="button" class="cart-qty-btn js-cart-inc" aria-label="Aumentar cantidad">+</button>
                </div>
                <span class="cart-item-subtotal">${escapeHtml(linePriceText)}</span>
                <button type="button" class="cart-remove-btn js-cart-remove" aria-label="Eliminar producto" title="Eliminar">Eliminar</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      totalUnitsEl.textContent = `${totalUnits} fragancia${totalUnits !== 1 ? 's' : ''}`;
      if (pricedSubtotal > 0 && unpricedCount === 0) {
        totalPriceEl.textContent = formatCOP(pricedSubtotal);
      } else if (pricedSubtotal > 0 && unpricedCount > 0) {
        totalPriceEl.textContent = `${formatCOP(pricedSubtotal)} + ${unpricedCount} por cotizar`;
      } else {
        totalPriceEl.textContent = 'Por confirmar';
      }

      const msg = buildWhatsAppMessage(items, noteInput ? noteInput.value : '');
      checkoutBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
    }

    function openDrawer() {
      renderDrawer();
      drawerBackdrop.classList.add('is-open');
      document.body.classList.add('cart-open');
    }

    function closeDrawer() {
      drawerBackdrop.classList.remove('is-open');
      document.body.classList.remove('cart-open');
    }

    function addItem(newItem) {
      const items = loadCart();
      const id = makeItemId(newItem);
      const qtyToAdd = Math.max(1, parseInt(newItem.qty, 10) || 1);
      const existing = items.find(it => it.id === id);

      if (existing) {
        existing.qty = Math.min(99, (parseInt(existing.qty, 10) || 1) + qtyToAdd);
      } else {
        items.push({
          id        : id,
          name      : newItem.name || 'Fragancia Exclusiva',
          category  : newItem.category || '',
          pres      : newItem.pres || '',
          unitPrice : (typeof newItem.unitPrice === 'number' && !isNaN(newItem.unitPrice)) ? newItem.unitPrice : null,
          priceLabel: newItem.priceLabel || 'Consultar',
          imgSrc    : newItem.imgSrc || 'assets/frasco.jpg',
          qty       : Math.min(99, qtyToAdd),
        });
      }

      saveCart(items);
      renderDrawer();
      showToast(newItem.name || 'Fragancia');
    }

    function updateQty(id, delta) {
      let items = loadCart();
      const target = items.find(it => it.id === id);
      if (!target) return;
      const next = (parseInt(target.qty, 10) || 1) + delta;
      if (next <= 0) {
        items = items.filter(it => it.id !== id);
      } else {
        target.qty = Math.min(99, next);
      }
      saveCart(items);
      renderDrawer();
    }

    function removeItem(id) {
      const items = loadCart().filter(it => it.id !== id);
      saveCart(items);
      renderDrawer();
    }

    function clearCart() {
      saveCart([]);
      renderDrawer();
    }

    if (headerCartBtn) headerCartBtn.addEventListener('click', openDrawer);
    if (floatCartBtn) floatCartBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (toastOpenBtn) {
      toastOpenBtn.addEventListener('click', () => {
        toast.classList.remove('is-visible');
        openDrawer();
      });
    }

    drawerBackdrop.addEventListener('click', e => {
      if (e.target === drawerBackdrop) closeDrawer();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawerBackdrop.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    bodyEl.addEventListener('click', e => {
      if (!e.target || !e.target.closest) return;
      const itemEl = e.target.closest('.cart-item');
      if (!itemEl) return;
      const id = itemEl.getAttribute('data-cart-id');
      if (e.target.closest('.js-cart-inc')) updateQty(id, 1);
      else if (e.target.closest('.js-cart-dec')) updateQty(id, -1);
      else if (e.target.closest('.js-cart-remove')) removeItem(id);
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', clearCart);
    }

    function syncCheckoutHref() {
      const items = loadCart();
      if (items.length > 0) {
        const msg = buildWhatsAppMessage(items, noteInput ? noteInput.value : '');
        checkoutBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
      }
    }

    if (noteInput) {
      noteInput.addEventListener('input', syncCheckoutHref);
      noteInput.addEventListener('change', syncCheckoutHref);
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', syncCheckoutHref);
    }

    window.addEventListener('storage', e => {
      if (e.key === STORAGE_KEY) renderDrawer();
    });

    renderDrawer();

    window.LocionesCart = {
      addItem,
      openDrawer,
      closeDrawer,
      clearCart,
      getItems: loadCart,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCartUI);
  } else {
    initCartUI();
  }
})();

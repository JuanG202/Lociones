// ============================================================
// LOCIONES EXCLUSIVAS — Catálogo Interactivo + Modal Completo
// Soporta Caballero, Dama y Lociones 1.1 (Hombre / Mujer)
// ============================================================

(function () {
  'use strict';

  const WHATSAPP_PHONE = '573046640221';

  function parsePriceNumber(priceStr) {
    const digits = (priceStr || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : null;
  }

  function formatCOP(num) {
    return '$' + num.toLocaleString('es-CO');
  }

  function extractAccords(tipo, desc) {
    const raw = (tipo + ' ' + desc).toLowerCase();
    const catalog = [
      { key: 'dulce', label: 'Dulce' },
      { key: 'amaderad', label: 'Amaderado' },
      { key: 'fresc', label: 'Fresco' },
      { key: 'floral', label: 'Floral' },
      { key: 'frutal', label: 'Frutal' },
      { key: 'oriental', label: 'Oriental' },
      { key: 'especiad', label: 'Especiado' },
      { key: 'acuátic', label: 'Acuático' },
      { key: 'acuatic', label: 'Acuático' },
      { key: 'cítric', label: 'Cítrico' },
      { key: 'citric', label: 'Cítrico' },
      { key: 'lujos', label: 'Lujoso' },
      { key: 'elegant', label: 'Elegante' },
      { key: 'vainilla', label: 'Vainilla' },
      { key: 'ámbar', label: 'Ámbar' },
      { key: 'ambar', label: 'Ámbar' },
      { key: 'aromátic', label: 'Aromático' },
      { key: 'aromatic', label: 'Aromático' },
      { key: 'intenso', label: 'Intenso' },
      { key: 'seductor', label: 'Seductor' },
      { key: 'gourmand', label: 'Gourmand' },
    ];

    const found = [];
    catalog.forEach(item => {
      if (raw.includes(item.key) && !found.includes(item.label)) {
        found.push(item.label);
      }
    });

    if (tipo && !found.includes(tipo)) {
      found.unshift(tipo);
    }
    return found.slice(0, 4);
  }

  function initCatalog() {
    const mainGrid = document.getElementById('main-grid');
    if (!mainGrid) return;

    const pathLower = window.location.pathname.toLowerCase();
    const titleLower = document.title.toLowerCase();
    const isUnoUno = pathLower.includes('1-1') || titleLower.includes('1.1');
    const isDama   = !isUnoUno && (pathLower.includes('dama') || titleLower.includes('dama'));
    const defaultCategory = isUnoUno ? 'Lociones 1.1' : (isDama ? 'Dama' : 'Caballero');
    const defaultSize     = isUnoUno ? 'Frasco Original' : 'Frasco vidrio 30 ml';

    // ── 1. Consolidar tarjetas dispersas en #main-grid ──────────
    document.querySelectorAll('.perfume-card-item').forEach(card => {
      if (card.parentElement !== mainGrid) {
        mainGrid.appendChild(card);
      }
    });

    document.querySelectorAll('.perfume-grid:not(#main-grid)').forEach(g => {
      if (!g.querySelector('.perfume-card-item')) g.remove();
    });

    const perfumeCards = Array.from(mainGrid.querySelectorAll('.perfume-card-item'));

    // ── 2. Reestructurar cada tarjeta ──────────────────────────
    perfumeCards.forEach((card, index) => {
      if (card.querySelector('.card-img-wrap')) return;

      const img   = card.querySelector('.perfume-image');
      const name  = card.querySelector('.perfume-name');
      const type  = card.querySelector('.perfume-type');
      const desc  = card.querySelector('.perfume-description');
      const price = card.querySelector('.perfume-price');
      const waBtn = card.querySelector('.whatsapp-btn-card');

      if (!img || !name) return;

      const nombreTexto = (card.getAttribute('data-nombre') || name.textContent).trim();
      const tipoTexto   = (card.getAttribute('data-tipo') || (type ? type.textContent : 'Exclusiva')).trim();
      const descTexto   = (card.getAttribute('data-descripcion') || (desc ? desc.textContent : '')).trim();
      const valorTexto  = (card.getAttribute('data-valor') || (price ? price.textContent : '$17.000')).trim();
      const generoTexto = (card.getAttribute('data-genero') || '').trim().toLowerCase();
      const presTexto   = (card.getAttribute('data-presentacion') || defaultSize).trim();
      const imgSrc      = img.getAttribute('src') || 'assets/frasco.jpg';

      card.dataset.fullName     = name.textContent.trim();
      card.dataset.fullType     = tipoTexto;
      card.dataset.fullDesc     = descTexto;
      card.dataset.fullPrice    = valorTexto;
      card.dataset.genero       = generoTexto;
      card.dataset.presentacion = presTexto;
      card.dataset.imgSrc       = imgSrc;
      card.style.animationDelay = Math.min(index * 0.02, 0.5) + 's';

      // Contenedor de imagen
      const imgWrap = document.createElement('div');
      imgWrap.className = 'card-img-wrap';
      img.setAttribute('loading', 'lazy');
      imgWrap.appendChild(img);

      // Etiqueta de género en Lociones 1.1
      if (generoTexto) {
        const gPill = document.createElement('span');
        gPill.className = 'card-gender-pill';
        gPill.textContent = generoTexto === 'unisex'
          ? '✨ Unisex'
          : (generoTexto === 'mujer' ? '👱‍♀️ Mujer' : '🧔‍♂️ Hombre');
        imgWrap.appendChild(gPill);
      }

      // Acciones flotantes en hover
      const hoverActions = document.createElement('div');
      hoverActions.className = 'card-hover-actions';

      const quickCartBtn = document.createElement('button');
      quickCartBtn.type = 'button';
      quickCartBtn.className = 'card-action-btn js-add-cart';
      quickCartBtn.title = 'Agregar al carrito';
      quickCartBtn.setAttribute('aria-label', 'Agregar ' + nombreTexto + ' al carrito');
      quickCartBtn.textContent = '🛒';
      quickCartBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (window.LocionesCart) {
          window.LocionesCart.addItem(buildCardProductData(card, 1));
        }
      });
      hoverActions.appendChild(quickCartBtn);

      const quickViewBtn = document.createElement('button');
      quickViewBtn.type = 'button';
      quickViewBtn.className = 'card-action-btn js-open-detail';
      quickViewBtn.title = 'Ver fotos y descripción';
      quickViewBtn.setAttribute('aria-label', 'Ver detalle de ' + nombreTexto);
      quickViewBtn.textContent = '👁';
      quickViewBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openProductModal(card);
      });
      hoverActions.appendChild(quickViewBtn);

      if (waBtn) {
        const waQuick = document.createElement('a');
        waQuick.href = waBtn.href;
        waQuick.target = '_blank';
        waQuick.rel = 'noopener';
        waQuick.className = 'card-action-btn';
        waQuick.title = 'Pedir directo por WhatsApp';
        waQuick.textContent = '💬';
        hoverActions.appendChild(waQuick);
      }

      imgWrap.appendChild(hoverActions);

      // Cuerpo de tarjeta
      const body = document.createElement('div');
      body.className = 'card-body';
      if (type) body.appendChild(type);
      body.appendChild(name);
      if (desc) body.appendChild(desc);

      // Pie de tarjeta
      const footer = document.createElement('div');
      footer.className = 'card-footer';

      const priceRow = document.createElement('div');
      priceRow.className = 'card-price-row';
      if (price) priceRow.appendChild(price);

      const detailBtn = document.createElement('button');
      detailBtn.type = 'button';
      detailBtn.className = 'card-detail-btn js-open-detail';
      detailBtn.textContent = 'Ver más →';
      detailBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openProductModal(card);
      });
      priceRow.appendChild(detailBtn);
      footer.appendChild(priceRow);

      const ctaGroup = document.createElement('div');
      ctaGroup.className = 'card-cta-group';

      const addCartBtn = document.createElement('button');
      addCartBtn.type = 'button';
      addCartBtn.className = 'card-cart-btn js-add-cart';
      addCartBtn.textContent = '+ Carrito';
      addCartBtn.setAttribute('aria-label', 'Agregar ' + nombreTexto + ' al carrito');
      addCartBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (window.LocionesCart) {
          window.LocionesCart.addItem(buildCardProductData(card, 1));
        }
      });
      ctaGroup.appendChild(addCartBtn);

      if (waBtn) {
        waBtn.textContent = 'Pedir';
        waBtn.setAttribute('rel', 'noopener');
        waBtn.addEventListener('click', function (e) {
          e.stopPropagation();
        });
        ctaGroup.appendChild(waBtn);
      }

      footer.appendChild(ctaGroup);
      body.appendChild(footer);

      card.innerHTML = '';
      card.appendChild(imgWrap);
      card.appendChild(body);
    });

    // ── 3. Construir Modal de Producto Completo ────────────────
    const modal = document.createElement('div');
    modal.id = 'productDetailModal';
    modal.className = 'modal-locion';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modalProductTitle');
    modal.innerHTML = `
      <div class="modal-product-dialog">
        <button type="button" class="close-modal" id="closeProductModal" aria-label="Cerrar">✕</button>

        <div class="modal-gallery">
          <div class="modal-main-photo-wrap">
            <span class="modal-photo-tag" id="modalPhotoTag">🎄 Edición Navidad</span>
            <img src="assets/frasco.jpg" alt="Fragancia" class="modal-main-photo" id="modalMainPhoto">
          </div>
          <div class="modal-thumbs" id="modalThumbs"></div>
        </div>

        <div class="modal-info">
          <div class="modal-eyebrow">
            <span class="modal-cat-pill" id="modalCatPill">Caballero</span>
            <span class="modal-stock-pill">✓ Disponible</span>
          </div>

          <h2 class="modal-title" id="modalProductTitle">Nombre de Loción</h2>

          <div class="modal-price-row">
            <span class="modal-price" id="modalProductPrice">$17.000</span>
            <span class="modal-size-note" id="modalSizeNote">COP · Frasco vidrio 30 ml</span>
          </div>

          <div>
            <div class="modal-section-label">Notas & Perfil Olfativo</div>
            <div class="modal-accords" id="modalAccords"></div>
          </div>

          <div>
            <div class="modal-section-label">Descripción del Producto</div>
            <p class="modal-description" id="modalProductDesc"></p>
          </div>

          <div class="modal-specs">
            <div class="modal-spec-item">Presentación<strong id="modalSpecPres">Frasco vidrio 30 ml</strong></div>
            <div class="modal-spec-item">Fijación<strong>Alta concentración</strong></div>
            <div class="modal-spec-item">Categoría<strong id="modalSpecCat">Caballero</strong></div>
            <div class="modal-spec-item">Entrega<strong>Envío rápido a domicilio</strong></div>
          </div>

          <div class="modal-order-controls">
            <div class="qty-control" aria-label="Cantidad">
              <button type="button" class="qty-btn" id="qtyMinus" aria-label="Disminuir">−</button>
              <span class="qty-val" id="qtyValue">1</span>
              <button type="button" class="qty-btn" id="qtyPlus" aria-label="Aumentar">+</button>
            </div>
            <span class="qty-label">Cantidad de unidades</span>
          </div>

          <div class="modal-cta-stack">
            <button type="button" class="modal-cart-cta" id="modalAddCartBtn">
              <span>🛍️</span>
              <span id="modalAddCartText">Agregar al carrito · $17.000</span>
            </button>
            <a href="#" target="_blank" rel="noopener" class="modal-wa-cta modal-wa-secondary" id="modalWaCta">
              <span>💬</span>
              <span id="modalWaCtaText">Pedir solo esta por WhatsApp · $17.000</span>
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const modalMainPhoto = document.getElementById('modalMainPhoto');
    const modalThumbs    = document.getElementById('modalThumbs');
    const modalPhotoTag  = document.getElementById('modalPhotoTag');
    const modalCatPill   = document.getElementById('modalCatPill');
    const modalTitle     = document.getElementById('modalProductTitle');
    const modalPrice     = document.getElementById('modalProductPrice');
    const modalSizeNote  = document.getElementById('modalSizeNote');
    const modalAccords   = document.getElementById('modalAccords');
    const modalDesc      = document.getElementById('modalProductDesc');
    const modalSpecPres  = document.getElementById('modalSpecPres');
    const modalSpecCat   = document.getElementById('modalSpecCat');
    const qtyMinus       = document.getElementById('qtyMinus');
    const qtyPlus        = document.getElementById('qtyPlus');
    const qtyValue       = document.getElementById('qtyValue');
    const modalAddCartBtn  = document.getElementById('modalAddCartBtn');
    const modalAddCartText = document.getElementById('modalAddCartText');
    const modalWaCta     = document.getElementById('modalWaCta');
    const modalWaCtaText = document.getElementById('modalWaCtaText');
    const closeModalBtn  = document.getElementById('closeProductModal');

    let currentProduct = { name: '', category: defaultCategory, pres: defaultSize, unitPrice: 17000, priceLabel: '$17.000', imgSrc: 'assets/frasco.jpg', qty: 1 };

    function buildCardProductData(card, qty) {
      const name      = card.dataset.fullName || 'Fragancia Exclusiva';
      const priceText = card.dataset.fullPrice || '$17.000';
      const pres      = card.dataset.presentacion || defaultSize;
      const gen       = card.dataset.genero;
      const imgSrc    = card.dataset.imgSrc || 'assets/frasco.jpg';

      const genLabel = gen === 'unisex' ? 'Unisex' : (gen === 'mujer' ? 'Mujer' : 'Hombre');
      const cardCatLabel = gen ? `1.1 · ${genLabel}` : defaultCategory;

      return {
        name      : name,
        category  : cardCatLabel,
        pres      : pres,
        unitPrice : parsePriceNumber(priceText),
        priceLabel: priceText,
        imgSrc    : imgSrc,
        qty       : qty || 1,
      };
    }

    function refreshOrderCTA() {
      if (currentProduct.unitPrice !== null) {
        const total = currentProduct.unitPrice * currentProduct.qty;
        const totalStr = formatCOP(total);
        modalPrice.textContent = totalStr;
        modalAddCartText.textContent = `Agregar al carrito · ${totalStr}`;
        modalWaCtaText.textContent = `Pedir solo esta por WhatsApp · ${totalStr}`;

        const msg = `¡Hola! Me interesa la fragancia *${currentProduct.name}* (${currentProduct.category}, ${currentProduct.pres}) x${currentProduct.qty} — Total: ${totalStr}.`;
        modalWaCta.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
      } else {
        const label = currentProduct.priceLabel || 'Consultar';
        modalPrice.textContent = label;
        modalAddCartText.textContent = `Agregar al carrito · ${label}`;
        modalWaCtaText.textContent = 'Consultar solo esta por WhatsApp';

        const msg = `¡Hola! Me interesa la fragancia *${currentProduct.name}* (${currentProduct.category}, ${currentProduct.pres}) x${currentProduct.qty}. ¿Qué precio tiene?`;
        modalWaCta.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
      }
    }

    function openProductModal(card) {
      const name      = card.dataset.fullName || 'Fragancia Exclusiva';
      const type      = card.dataset.fullType || 'Exclusiva';
      const rawDesc   = card.dataset.fullDesc || 'Fragancia exclusiva de larga duración.';
      const pres      = card.dataset.presentacion || defaultSize;
      const imgSrc    = card.dataset.imgSrc || 'assets/frasco.jpg';

      const cardData = buildCardProductData(card, 1);
      const cardCatLabel = cardData.category;
      const parsedPrice = cardData.unitPrice;

      currentProduct = cardData;
      qtyValue.textContent = '1';

      modalPhotoTag.textContent = isUnoUno ? '✨ Frasco Original 1.1' : '🎄 Edición Navidad';
      modalCatPill.textContent  = `${cardCatLabel} · ${type}`;
      modalSpecCat.textContent  = `${cardCatLabel} (${type})`;
      modalSpecPres.textContent = pres;
      modalSizeNote.textContent = parsedPrice !== null ? `COP · ${pres}` : pres;
      modalTitle.textContent    = name;
      modalDesc.textContent     = isUnoUno
        ? `${rawDesc} Presentación ${pres} calidad 1.1 con frasco original y excelente fijación.`
        : `${rawDesc} Presentación en ${pres} de alta concentración y excelente proyección, ideal para uso diario o regalo navideño.`;

      const accords = extractAccords(type, rawDesc);
      modalAccords.innerHTML = accords
        .map(a => `<span class="modal-accord-chip">${a}</span>`)
        .join('');

      const customPhotos = card.getAttribute('data-fotos')
        ? card.getAttribute('data-fotos').split(',').map(s => s.trim()).filter(Boolean)
        : [];
      const galleryPhotos = isUnoUno
        ? [imgSrc, ...(customPhotos.filter(p => p !== imgSrc))].slice(0, 4)
        : [
            imgSrc,
            ...(customPhotos.filter(p => p !== imgSrc)),
            'assets/fondo.png',
            'assets/perfu.png',
          ].slice(0, 3);

      modalMainPhoto.src = galleryPhotos[0];
      modalMainPhoto.alt = name;

      modalThumbs.innerHTML = '';
      modalThumbs.style.display = galleryPhotos.length > 1 ? '' : 'none';
      galleryPhotos.forEach((src, idx) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = 'modal-thumb' + (idx === 0 ? ' active' : '');
        thumb.setAttribute('aria-label', `Foto ${idx + 1} de ${name}`);
        thumb.innerHTML = `<img src="${src}" alt="${name} vista ${idx + 1}">`;
        thumb.addEventListener('click', () => {
          modalMainPhoto.src = src;
          modalThumbs.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
          thumb.classList.add('active');
        });
        modalThumbs.appendChild(thumb);
      });

      refreshOrderCTA();

      modal.classList.add('is-open');
      document.body.classList.add('modal-open');
    }

    function closeProductModal() {
      modal.classList.remove('is-open');
      document.body.classList.remove('modal-open');
    }

    qtyMinus.addEventListener('click', () => {
      if (currentProduct.qty > 1) {
        currentProduct.qty--;
        qtyValue.textContent = String(currentProduct.qty);
        refreshOrderCTA();
      }
    });

    qtyPlus.addEventListener('click', () => {
      if (currentProduct.qty < 20) {
        currentProduct.qty++;
        qtyValue.textContent = String(currentProduct.qty);
        refreshOrderCTA();
      }
    });

    modalAddCartBtn.addEventListener('click', () => {
      if (window.LocionesCart) {
        window.LocionesCart.addItem(Object.assign({}, currentProduct));
      }
      closeProductModal();
    });

    closeModalBtn.addEventListener('click', closeProductModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProductModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeProductModal();
      }
    });

    mainGrid.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('a[href*="wa.me"]')) return;
      const card = e.target.closest('.perfume-card-item');
      if (!card) return;

      if (e.target.closest('.js-add-cart')) {
        e.stopPropagation();
        if (window.LocionesCart) {
          window.LocionesCart.addItem(buildCardProductData(card, 1));
        }
        return;
      }

      openProductModal(card);
    });

    // ── 4. Filtros por Género (1.1) + Aroma + Buscador ─────────
    const searchInput  = document.getElementById('search-input');
    const resultsCount = document.getElementById('resultsCount');
    const filtersRow   = document.querySelector('.filters-row');
    const genderTabs   = document.querySelectorAll('.gender-tab');
    let activeFamily   = 'todos';
    let activeGender   = 'todos';

    genderTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeGender = tab.getAttribute('data-gender') || 'todos';
        genderTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        applyFilters();
      });
    });

    const families = [
      { id: 'todos',    label: 'Todas' },
      { id: 'dulce',    label: 'Dulce' },
      { id: 'fresc',    label: 'Fresco' },
      { id: 'amaderad', label: 'Amaderado' },
      { id: 'oriental', label: 'Oriental' },
      { id: 'floral',   label: 'Floral' },
      { id: 'frutal',   label: 'Frutal' },
      { id: 'elegant',  label: 'Elegante' },
    ];

    if (filtersRow) {
      const pillsBar = document.createElement('div');
      pillsBar.className = 'aroma-pills';
      families.forEach(fam => {
        if (fam.id !== 'todos') {
          const hasMatch = perfumeCards.some(c => {
            const t = (c.dataset.fullType || '').toLowerCase();
            const d = (c.dataset.fullDesc || '').toLowerCase();
            return t.includes(fam.id) || d.includes(fam.id);
          });
          if (!hasMatch) return;
        }
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'aroma-pill' + (fam.id === 'todos' ? ' active' : '');
        pill.textContent = fam.label;
        pill.addEventListener('click', () => {
          activeFamily = fam.id;
          pillsBar.querySelectorAll('.aroma-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          applyFilters();
        });
        pillsBar.appendChild(pill);
      });
      filtersRow.insertAdjacentElement('afterend', pillsBar);
    }

    function applyFilters() {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visible = 0;

      perfumeCards.forEach(card => {
        const nombre = (card.dataset.fullName || '').toLowerCase();
        const tipo   = (card.dataset.fullType || '').toLowerCase();
        const desc   = (card.dataset.fullDesc || '').toLowerCase();
        const genero = (card.dataset.genero   || '').toLowerCase();

        const matchesQuery  = !query || nombre.includes(query) || tipo.includes(query) || desc.includes(query);
        const matchesFam    = activeFamily === 'todos' || tipo.includes(activeFamily) || desc.includes(activeFamily);
        const matchesGender =
          activeGender === 'todos' ||
          genero === activeGender ||
          (genero === 'unisex' && (activeGender === 'hombre' || activeGender === 'mujer'));

        if (matchesQuery && matchesFam && matchesGender) {
          card.style.display = '';
          visible++;
        } else {
          card.style.display = 'none';
        }
      });

      if (resultsCount) {
        resultsCount.textContent = `${visible} fragancia${visible !== 1 ? 's' : ''}`;
      }

      if (visible === 0) showNoResults();
      else hideNoResults();
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
    applyFilters();

    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader) {
      window.addEventListener('scroll', () => {
        siteHeader.classList.toggle('scrolled', window.scrollY > 10);
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCatalog);
  } else {
    initCatalog();
  }

  function showNoResults() {
    if (document.getElementById('no-results')) return;
    const el = document.createElement('div');
    el.id = 'no-results';
    el.innerHTML = `
      <div class="nr-icon">🔍</div>
      <p>No se encontraron fragancias con ese filtro</p>
      <p style="font-size:0.76rem;margin-top:6px;opacity:0.7">Prueba con otro término o selecciona "Todas"</p>
    `;
    const grid = document.getElementById('main-grid');
    if (grid) grid.appendChild(el);
  }

  function hideNoResults() {
    const el = document.getElementById('no-results');
    if (el) el.remove();
  }
})();

/* =====================================================
   CHRISTMAS ELEGANCE — Lociones Exclusivas
   Nieve sutil + confetti oro/borgoña + badges navideños
   ===================================================== */

(function () {
  'use strict';

  /* ── 1. NIEVE SUTIL Y LIGERA ────────────────────── */
  function createSnowflake() {
    const flake = document.createElement('div');
    flake.classList.add('xmas-snowflake');
    const symbols = ['❄', '❅', '•'];
    flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    const size  = Math.random() * 10 + 8;   // 8–18px
    const left  = Math.random() * 100;
    const delay = Math.random() * 10;
    const dur   = Math.random() * 7 + 9;    // 9–16s suave
    const swing = Math.random() * 44 - 22;

    Object.assign(flake.style, {
      left             : left + 'vw',
      fontSize         : size + 'px',
      animationDuration: dur + 's',
      animationDelay   : '-' + delay + 's',
      '--swing'        : swing + 'px',
      color            : Math.random() > 0.45 ? 'rgba(255,255,255,0.75)' : 'rgba(196,155,87,0.55)',
    });

    document.body.appendChild(flake);
    flake.addEventListener('animationiteration', () => {
      flake.style.left = Math.random() * 100 + 'vw';
    });
  }

  function initSnow(count) {
    for (let i = 0; i < count; i++) createSnowflake();
  }

  /* ── 2. CONFETTI EN COLORES DE LA MARCA ─────────── */
  function burstConfetti(x, y) {
    const colors = ['#C49B57', '#6E141B', '#E5CFA2', '#FFFFFF', '#9A7438'];
    for (let i = 0; i < 16; i++) {
      const bit = document.createElement('div');
      bit.classList.add('xmas-confetti-bit');
      bit.style.left = x + 'px';
      bit.style.top  = y + 'px';
      bit.style.background = colors[Math.floor(Math.random() * colors.length)];
      const dx = (Math.random() - 0.5) * 140;
      const dy = (Math.random() - 1.15) * 140;
      bit.style.setProperty('--dx', dx + 'px');
      bit.style.setProperty('--dy', dy + 'px');
      document.body.appendChild(bit);
      bit.addEventListener('animationend', () => bit.remove());
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    const btn = e.target.closest('.btn-gold, .btn-outline, .whatsapp-btn-card, .modal-wa-cta');
    if (btn) burstConfetti(e.clientX || 0, e.clientY || 0);
  });

  /* ── 3. BADGES "IDEAL REGALO" EN DESTACADOS ─────── */
  function addXmasBadges() {
    const cards = document.querySelectorAll('.perfume-card-item');
    const featured = [0, 3, 7, 11];
    cards.forEach((card, i) => {
      if (!featured.includes(i % 12)) return;
      if (card.querySelector('.xmas-badge')) return;
      const badge = document.createElement('div');
      badge.classList.add('xmas-badge');
      badge.textContent = '🎁 Ideal regalo';
      const imgWrap = card.querySelector('.card-img-wrap');
      (imgWrap || card).appendChild(badge);
    });
  }

  function initChristmas() {
    initSnow(24);
    // Esperar a que modal-locion.js arme .card-img-wrap
    setTimeout(addXmasBadges, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmas);
  } else {
    initChristmas();
  }
})();

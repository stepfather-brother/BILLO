/* ============================================================
   BILLIO — Shared site behaviours (navbar, mobile menu, footer)
   Loaded on every page. Depends on event-data.js (for BILLIO_SITE).
   ============================================================ */
(function () {
  'use strict';

  /* ----- Navbar: scroll shadow + mobile menu toggle ----- */
  function initNavbar() {
    var navbar = document.querySelector('.billio-navbar');
    if (!navbar) return;

    var hamburger = navbar.querySelector('.billio-hamburger');
    var mobileMenu = navbar.querySelector('.billio-mobile-menu');

    // Scroll shadow
    var onScroll = function () {
      if (window.scrollY > 8) navbar.classList.add('billio-navbar--scrolled');
      else navbar.classList.remove('billio-navbar--scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Hamburger
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', function () {
        var open = navbar.classList.toggle('billio-navbar--open');
        hamburger.classList.toggle('is-open', open);
        hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      // Close menu when a link inside it is clicked
      mobileMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          navbar.classList.remove('billio-navbar--open');
          hamburger.classList.remove('is-open');
          hamburger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Language dropdown (desktop)
    var langBtn = navbar.querySelector('.billio-lang__btn');
    var langDrop = navbar.querySelector('.billio-lang__dropdown');
    if (langBtn && langDrop) {
      langBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = langDrop.classList.toggle('is-open');
        langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        langDrop.style.display = open ? 'block' : 'none';
      });
      document.addEventListener('click', function () {
        langDrop.classList.remove('is-open');
        langDrop.style.display = 'none';
        langBtn.setAttribute('aria-expanded', 'false');
      });
      langDrop.addEventListener('click', function (e) { e.stopPropagation(); });
    }
  }

  /* ----- Footer year ----- */
  function initFooterYear() {
    var y = (window.BILLIO_SITE && window.BILLIO_SITE.year) || new Date().getFullYear();
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = '© ' + y + ' Billio (Aplikasi Wirausaha Nusantara). All rights reserved.';
    });
  }

  /* ----- Toast helper (global) ----- */
  var toastEl = null, toastTimer = null;
  window.bxToast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'bx-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2600);
  };

  /* ----- Modal helper (global) ----- */
  window.bxOpenModal = function (htmlContent) {
    var backdrop = document.createElement('div');
    backdrop.className = 'bx-modal-backdrop';
    backdrop.innerHTML =
      '<div class="bx-modal">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #e2e8f0;">' +
      '<button type="button" class="bx-modal-close" aria-label="Tutup" style="border:none;background:#f1f5f9;color:#475569;width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:18px;line-height:1;">×</button>' +
      '</div>' +
      '<div class="bx-modal-body" style="padding:20px;">' + htmlContent + '</div>' +
      '</div>';
    document.body.appendChild(backdrop);
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
    var close = function () {
      backdrop.classList.remove('is-open');
      setTimeout(function () { backdrop.remove(); }, 220);
    };
    backdrop.querySelector('.bx-modal-close').addEventListener('click', close);
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return backdrop;
  };

  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    initFooterYear();
  });
})();

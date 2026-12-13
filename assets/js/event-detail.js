/* ============================================================
   BILLIO — Event detail page logic
   Renders ticket categories, tabs, qty selection, live order
   summary, benefit modal, and hands off to checkout.html.
   Depends on: event-data.js, main.js
   ============================================================ */
(function () {
  'use strict';

  var EV = window.BILLIO_EVENT;
  var SITE = window.BILLIO_SITE;
  if (!EV) return;

  /* ---------- helpers ---------- */
  var BADGE_TONES = {
    emerald: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    purple:  'bg-purple-100 text-purple-800 border-purple-300',
    sky:     'bg-sky-100 text-sky-800 border-sky-300',
    amber:   'bg-amber-100 text-amber-800 border-amber-300',
    slate:   'bg-slate-100 text-slate-800 border-slate-200'
  };

  var ICON = {
    check: '<svg class="w-3.5 h-3.5 text-[#38b6ff] shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    chevronDown: '<svg class="w-3 h-3 transition-transform duration-200" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>',
    soldout: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    clock: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>'
  };

  // State: { categoryId: qty }
  var selection = {};
  var MAX = SITE.maxTicketsPerOrder || 5;

  function totalQty() {
    return Object.keys(selection).reduce(function (s, k) { return s + selection[k]; }, 0);
  }

  /* ---------- render ticket cards ---------- */
  function renderTickets() {
    var list = document.getElementById('ticket-list');
    if (!list) return;

    var html = EV.categories.map(function (c) {
      var disabled = c.availability !== 'available';
      var cardState = disabled
        ? 'opacity-70 bg-slate-50/80 cursor-not-allowed'
        : 'hover:border-[#38b6ff]/60 hover:shadow-xs';

      // benefits shown inline (first 2)
      var inlineBens = c.benefits.slice(0, 2).map(function (b) {
        return '<div class="flex items-start gap-1.5">' + ICON.check + '<span>' + escapeHtml(b) + '</span></div>';
      }).join('');

      var benefitsToggle = c.benefits.length > 2
        ? '<div class="mt-2"><button type="button" data-benefits="' + c.id + '" class="bx-benefits-btn text-[11px] font-bold text-[#0284c7] hover:text-[#0369a1] flex items-center gap-1 transition-colors"><span>Lihat Seluruh Benefit</span>' + ICON.chevronDown + '</button></div>'
        : '';

      // footer: stepper for available, status pill otherwise
      var footer;
      if (c.availability === 'available') {
        footer =
          '<div class="flex items-center gap-3">' +
            '<div class="qty-stepper" data-cat="' + c.id + '">' +
              '<button type="button" data-act="dec" aria-label="Kurangi">−</button>' +
              '<span class="qty-value" data-qty="' + c.id + '">0</span>' +
              '<button type="button" data-act="inc" aria-label="Tambah">+</button>' +
            '</div>' +
            '<span class="text-[11px] font-semibold text-slate-500">Sisa <span class="text-[#0284c7] font-bold">' + c.remaining + '</span> tiket</span>' +
          '</div>';
      } else if (c.availability === 'soldout') {
        footer =
          '<div class="w-full text-center py-1"><span class="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200">' + ICON.soldout + '<span>Tiket Habis Terjual</span></span></div>';
      } else {
        footer =
          '<div class="w-full text-center py-1"><span class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">' + ICON.clock + '<span>Coming Soon</span></span></div>';
      }

      return (
        '<div class="group relative bg-white rounded-2xl border transition-all duration-200 overflow-hidden border-slate-200/90 shadow-2xs ' + cardState + '" data-card="' + c.id + '">' +
          '<div class="p-4 sm:p-5">' +
            '<div class="flex items-start justify-between gap-3">' +
              '<div class="space-y-1">' +
                '<div class="flex items-center gap-2">' +
                  '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ' + (BADGE_TONES[c.badgeTone] || BADGE_TONES.slate) + '">' + escapeHtml(c.badge) + '</span>' +
                '</div>' +
                '<h3 class="text-base sm:text-lg font-black text-slate-900 tracking-tight">' + escapeHtml(c.name) + '</h3>' +
              '</div>' +
              '<div class="text-right shrink-0">' +
                '<span class="text-xs text-slate-400 block font-medium">Harga</span>' +
                '<span class="text-base sm:text-xl font-black text-slate-900"> ' + (c.price > 0 ? window.bxRupiah(c.price) : 'Rp 0') + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="mt-3 text-xs text-slate-600 leading-relaxed space-y-1">' +
              '<div class="flex items-start gap-1.5">' + ICON.check + '<span>' + escapeHtml(c.summary) + '</span></div>' +
              inlineBens +
            '</div>' +
            benefitsToggle +
          '</div>' +
          '<div class="px-4 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">' + footer + '</div>' +
        '</div>'
      );
    }).join('');

    list.innerHTML = html;
  }

  /* ---------- render about + terms + faq ---------- */
  function renderStaticSections() {
    var desc = document.getElementById('event-description');
    if (desc) desc.innerHTML = EV.descriptionHtml;

    var rules = document.getElementById('event-rules');
    if (rules) {
      rules.innerHTML = EV.rulesRegulations.map(function (r, i) {
        return '<p>' + (i + 1) + '. ' + escapeHtml(r) + '</p>';
      }).join('');
    }

    var faq = document.getElementById('event-faq');
    if (faq) {
      faq.innerHTML = EV.faq.map(function (item) {
        return (
          '<div class="border border-slate-200 rounded-xl overflow-hidden">' +
            '<p class="px-4 py-3 bg-slate-50 text-slate-900 font-semibold text-sm">' + escapeHtml(item.q) + '</p>' +
            '<p class="px-4 py-3 text-slate-600 text-sm leading-relaxed">' + escapeHtml(item.a) + '</p>' +
          '</div>'
        );
      }).join('');
    }
  }

  /* ---------- tabs ---------- */
  function initTabs() {
    var tabs = document.querySelectorAll('[data-tab]');
    var panes = {
      tickets: document.getElementById('pane-tickets'),
      about: document.getElementById('pane-about'),
      terms: document.getElementById('pane-terms')
    };
    if (!tabs.length) return;

    function activate(name) {
      tabs.forEach(function (t) {
        var active = t.dataset.tab === name;
        if (active) {
          t.className = t.className.replace(/text-slate-600 hover:text-\[#0284c7\]/g, '').trim();
          t.classList.add('bg-gradient-to-r', 'from-[#38b6ff]', 'to-[#0284c7]', 'text-white', 'shadow-xs');
          t.classList.remove('text-slate-600');
        } else {
          t.classList.remove('bg-gradient-to-r', 'from-[#38b6ff]', 'to-[#0284c7]', 'text-white', 'shadow-xs');
          if (!t.classList.contains('text-slate-600')) t.classList.add('text-slate-600', 'hover:text-[#0284c7]');
        }
      });
      Object.keys(panes).forEach(function (k) {
        if (panes[k]) panes[k].style.display = (k === name) ? '' : 'none';
      });
      var pane = panes[name];
      if (pane && name !== 'tickets') {
        pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { activate(t.dataset.tab); });
    });
    // default
    activate('tickets');
  }

  /* ---------- qty selection ---------- */
  function qtyOf(catId) { return selection[catId] || 0; }

  function setQty(catId, q) {
    var cat = EV.categories.filter(function (c) { return c.id === catId; })[0];
    if (!cat || cat.availability !== 'available') return;
    q = Math.max(0, Math.min(q, MAX, cat.remaining));
    // also cap by global max
    var others = totalQty() - qtyOf(catId);
    if (others + q > MAX) q = MAX - others;
    if (q < 0) q = 0;
    selection[catId] = q;
    var valEl = document.querySelector('[data-qty="' + catId + '"]');
    if (valEl) valEl.textContent = q;
    updateSummary();
  }

  function initQtySteppers() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var stepper = btn.closest('.qty-stepper');
      if (!stepper) return;
      var catId = Number(stepper.dataset.cat);
      var cur = qtyOf(catId);
      setQty(catId, btn.dataset.act === 'inc' ? cur + 1 : cur - 1);
    });

    // benefit buttons
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.bx-benefits-btn');
      if (!btn) return;
      var catId = Number(btn.dataset.benefits);
      var cat = EV.categories.filter(function (c) { return c.id === catId; })[0];
      if (!cat) return;
      var body =
        '<div class="space-y-3">' +
          '<div class="flex items-center gap-2">' +
            '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ' + (BADGE_TONES[cat.badgeTone] || BADGE_TONES.slate) + '">' + escapeHtml(cat.badge) + '</span>' +
            '<span class="text-base font-black text-slate-900">' + escapeHtml(cat.name) + '</span>' +
          '</div>' +
          '<p class="text-sm text-slate-600">' + escapeHtml(cat.summary) + '</p>' +
          '<div class="border-t border-slate-100 pt-3">' +
            '<p class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Benefit Tiket</p>' +
            '<ul class="space-y-2">' +
              cat.benefits.map(function (b) {
                return '<li class="flex items-start gap-2 text-sm text-slate-700">' + ICON.check + '<span>' + escapeHtml(b) + '</span></li>';
              }).join('') +
            '</ul>' +
          '</div>' +
          '<div class="border-t border-slate-100 pt-3 flex items-center justify-between">' +
            '<span class="text-xs text-slate-400">Harga / tiket</span>' +
            '<span class="text-lg font-black text-slate-900">' + (cat.price > 0 ? window.bxRupiah(cat.price) : 'Rp 0') + '</span>' +
          '</div>' +
        '</div>';
      window.bxOpenModal(body);
    });
  }

  /* ---------- order summary ---------- */
  function updateSummary() {
    var entries = EV.categories
      .map(function (c) { return { cat: c, qty: qtyOf(c.id) }; })
      .filter(function (x) { return x.qty > 0; });

    var qty = totalQty();
    var subtotal = entries.reduce(function (s, x) { return s + x.cat.price * x.qty; }, 0);
    var fee = SITE.platformFee * qty;
    var total = subtotal + fee;

    var sumCat = document.getElementById('summary-category');
    var sumQty = document.getElementById('summary-qty');
    var sumQtyFee = document.getElementById('summary-qty-fee');
    var sumSub = document.getElementById('summary-subtotal');
    var sumFee = document.getElementById('summary-fee');
    var sumTotal = document.getElementById('summary-total');
    var buyBtn = document.getElementById('buy-btn');
    var buyBtnMobile = document.getElementById('buy-btn-mobile');
    var mobileBar = document.getElementById('mobile-buy-bar');
    var mobileTotal = document.getElementById('mobile-total');

    if (entries.length === 0) {
      if (sumCat) sumCat.textContent = 'Belum dipilih';
      if (sumQty) sumQty.textContent = '0';
      if (sumQtyFee) sumQtyFee.textContent = '0';
      if (sumSub) sumSub.textContent = window.bxRupiah(0);
      if (sumFee) sumFee.textContent = window.bxRupiah(0);
      if (sumTotal) sumTotal.textContent = window.bxRupiah(0);
      if (buyBtn) buyBtn.disabled = true;
      if (mobileBar) mobileBar.classList.remove('is-visible');
    } else {
      // primary selection = first entry
      var primary = entries[0];
      if (sumCat) sumCat.textContent = primary.cat.name;
      if (sumQty) sumQty.textContent = qty;
      if (sumQtyFee) sumQtyFee.textContent = qty;
      if (sumSub) sumSub.textContent = window.bxRupiah(subtotal);
      if (sumFee) sumFee.textContent = window.bxRupiah(fee);
      if (sumTotal) sumTotal.textContent = window.bxRupiah(total);
      if (buyBtn) buyBtn.disabled = false;
      if (mobileTotal) mobileTotal.textContent = window.bxRupiah(total);
      if (mobileBar) mobileBar.classList.add('is-visible');
    }

    // disable + buttons when global max reached
    document.querySelectorAll('.qty-stepper').forEach(function (s) {
      var catId = Number(s.dataset.cat);
      var incBtn = s.querySelector('[data-act="inc"]');
      var decBtn = s.querySelector('[data-act="dec"]');
      if (incBtn) incBtn.disabled = (totalQty() >= MAX) || (qtyOf(catId) >= EV.categories.filter(function (c) { return c.id === catId; })[0].remaining);
      if (decBtn) decBtn.disabled = (qtyOf(catId) <= 0);
    });
  }

  /* ---------- checkout handoff ---------- */
  function initBuy() {
    function go() {
      var entries = EV.categories
        .map(function (c) { return { cat: c, qty: qtyOf(c.id) }; })
        .filter(function (x) { return x.qty > 0; });
      if (entries.length === 0) { window.bxToast('Pilih minimal 1 tiket terlebih dahulu'); return; }
      var subtotal = entries.reduce(function (s, x) { return s + x.cat.price * x.qty; }, 0);
      var qty = totalQty();
      var order = {
        event: {
          id: EV.id, name: EV.eventName, slug: EV.slug, venue: EV.venue,
          date: EV.eventDate, dateDisplay: EV.eventDateDisplay, day: EV.eventDay,
          openGate: EV.openGate, image: EV.image, organization: EV.organization,
          categoryLabel: EV.categoryLabelShort
        },
        items: entries.map(function (x) {
          return { id: x.cat.id, name: x.cat.name, badge: x.cat.badge, price: x.cat.price, qty: x.qty };
        }),
        qty: qty,
        subtotal: subtotal,
        platformFee: SITE.platformFee * qty,
        platformFeePerUnit: SITE.platformFee,
        total: subtotal + SITE.platformFee * qty,
        currency: SITE.currency,
        trxPrefix: EV.trxPrefix,
        createdAt: new Date().toISOString()
      };
      try { localStorage.setItem('billio_cart', JSON.stringify(order)); } catch (e) {}
      window.location.href = 'checkout.html';
    }
    var b1 = document.getElementById('buy-btn'); if (b1) b1.addEventListener('click', go);
    var b2 = document.getElementById('buy-btn-mobile'); if (b2) b2.addEventListener('click', go);
  }

  /* ---------- utils ---------- */
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- default selection (matches reference: 1× Early Bird Festival) ---------- */
  function applyDefaultSelection() {
    var first = EV.categories.filter(function (c) { return c.availability === 'available'; })[0];
    if (first) selection[first.id] = 1;
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderTickets();
    renderStaticSections();
    applyDefaultSelection();
    initTabs();
    initQtySteppers();
    updateSummary();
    initBuy();
  });
})();

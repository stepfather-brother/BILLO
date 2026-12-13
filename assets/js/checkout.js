/* ============================================================
   BILLIO — Checkout / registration logic
   Reads cart from localStorage (billio_cart), validates the
   participant form, computes totals, and produces an e-ticket
   confirmation with a real scannable QR (via qrserver API).
   Depends on: event-data.js, main.js
   ============================================================ */
(function () {
  'use strict';

  var SITE = window.BILLIO_SITE;

  function readCart() {
    try { return JSON.parse(localStorage.getItem('billio_cart') || 'null'); } catch (e) { return null; }
  }

  function bxRupiah(n) { return window.bxRupiah(n); }

  /* ---------- Render order recap ---------- */
  function renderRecap() {
    var cart = readCart();
    var recap = document.getElementById('order-recap');
    var recapItems = document.getElementById('recap-items');
    var recapTotal = document.getElementById('recap-total');
    var recapQty = document.getElementById('recap-qty');
    var payBtn = document.getElementById('pay-btn');
    var emptyState = document.getElementById('empty-state');
    var formWrap = document.getElementById('form-wrap');

    if (!cart || !cart.items || cart.items.length === 0) {
      if (recap) recap.style.display = 'none';
      if (formWrap) formWrap.style.display = 'none';
      if (emptyState) emptyState.style.display = '';
      if (payBtn) payBtn.style.display = 'none';
      return;
    }

    // header
    var evThumb = document.getElementById('recap-event-name');
    var evDate = document.getElementById('recap-event-date');
    var evLoc = document.getElementById('recap-event-venue');
    if (evThumb) evThumb.textContent = cart.event.name;
    if (evDate) evDate.textContent = cart.event.dateDisplay;
    if (evLoc) evLoc.textContent = cart.event.venue;

    // line items
    if (recapItems) {
      recapItems.innerHTML = cart.items.map(function (it) {
        return (
          '<div class="flex justify-between items-start gap-2">' +
            '<div class="min-w-0">' +
              '<p class="text-sm font-semibold text-slate-900 leading-snug">' + escapeHtml(it.name) + '</p>' +
              '<p class="text-[11px] text-slate-400">' + it.qty + ' × ' + bxRupiah(it.price) + '</p>' +
            '</div>' +
            '<span class="text-sm font-semibold text-slate-900 whitespace-nowrap">' + bxRupiah(it.price * it.qty) + '</span>' +
          '</div>'
        );
      }).join('');
    }
    if (recapQty) recapQty.textContent = cart.qty;
    if (recapTotal) recapTotal.textContent = bxRupiah(cart.total);

    // platform fee line
    var feeLine = document.getElementById('recap-fee');
    if (feeLine) feeLine.textContent = bxRupiah(cart.platformFee);
    var subLine = document.getElementById('recap-subtotal');
    if (subLine) subLine.textContent = bxRupiah(cart.subtotal);
  }

  /* ---------- Payment method selection ---------- */
  function initPaymentMethods() {
    var methods = document.querySelectorAll('.pay-method');
    var hidden = document.getElementById('payment-method-input');
    var ccFields = document.getElementById('cc-fields');
    var vaFields = document.getElementById('va-fields');
    var qrisPreview = document.getElementById('qris-preview');
    methods.forEach(function (m) {
      m.addEventListener('click', function () {
        methods.forEach(function (x) {
          x.classList.remove('border-[#38b6ff]', 'ring-2', 'ring-[#38b6ff]/30', 'bg-[#38b6ff]/5');
          x.classList.add('border-slate-200');
          x.querySelector('.pay-radio').classList.add('opacity-0');
        });
        m.classList.remove('border-slate-200');
        m.classList.add('border-[#38b6ff]', 'ring-2', 'ring-[#38b6ff]/30', 'bg-[#38b6ff]/5');
        m.querySelector('.pay-radio').classList.remove('opacity-0');
        var val = m.dataset.method;
        if (hidden) hidden.value = val;
        if (ccFields) ccFields.style.display = (val === 'cc') ? '' : 'none';
        if (vaFields) vaFields.style.display = (val === 'va') ? '' : 'none';
        if (qrisPreview) qrisPreview.style.display = (val === 'qris') ? '' : 'none';
      });
    });
    // default select QRIS
    if (methods[0]) methods[0].click();
  }

  /* ---------- Validation ---------- */
  function validate(form) {
    var errors = [];
    var required = ['fullname', 'email', 'phone', 'idNumber'];
    required.forEach(function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      if (!el || !el.value.trim()) {
        errors.push({ name: name, msg: 'Wajib diisi' });
      }
    });
    var email = form.querySelector('[name="email"]');
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      errors.push({ name: 'email', msg: 'Format email tidak valid' });
    }
    var phone = form.querySelector('[name="phone"]');
    if (phone && phone.value && !/^[0-9+\-\s]{8,20}$/.test(phone.value)) {
      errors.push({ name: 'phone', msg: 'Nomor telepon tidak valid' });
    }
    var idNumber = form.querySelector('[name="idNumber"]');
    if (idNumber && idNumber.value && idNumber.value.replace(/\D/g, '').length < 6) {
      errors.push({ name: 'idNumber', msg: 'Nomor identitas terlalu pendek' });
    }
    return errors;
  }

  function showFieldErrors(form, errors) {
    // clear
    form.querySelectorAll('[data-error]').forEach(function (el) { el.textContent = ''; });
    form.querySelectorAll('.bx-input').forEach(function (el) { el.classList.remove('border-rose-400'); });
    errors.forEach(function (e) {
      var errEl = form.querySelector('[data-error="' + e.name + '"]');
      if (errEl) errEl.textContent = e.msg;
      var input = form.querySelector('[name="' + e.name + '"]');
      if (input) input.classList.add('border-rose-400');
    });
    if (errors.length) {
      var first = form.querySelector('[name="' + errors[0].name + '"]');
      if (first) first.focus();
    }
  }

  /* ---------- Order ID + QR ---------- */
  function genOrderId(prefix) {
    var d = new Date();
    var ymd = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    var rand = String(Math.floor(1000 + Math.random() * 9000));
    return (prefix || 'BILLIO') + '-' + ymd + '-' + rand;
  }

  function qrSrc(data) {
    return 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=' + encodeURIComponent(data);
  }

  /* ---------- Submit ---------- */
  function initSubmit() {
    var form = document.getElementById('checkout-form');
    var payBtn = document.getElementById('pay-btn');
    if (!form || !payBtn) return;

    payBtn.addEventListener('click', function () {
      var errors = validate(form);
      showFieldErrors(form, errors);
      if (errors.length) { window.bxToast('Periksa kembali data Anda'); return; }

      var cart = readCart();
      if (!cart) return;

      payBtn.disabled = true;
      payBtn.innerHTML = '<svg class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path></svg><span>Memproses…</span>';

      var participant = {
        fullname: form.querySelector('[name="fullname"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        phone: form.querySelector('[name="phone"]').value.trim(),
        idType: form.querySelector('[name="idType"]').value,
        idNumber: form.querySelector('[name="idNumber"]').value.trim(),
        gender: form.querySelector('[name="gender"]').value,
        birthDate: form.querySelector('[name="birthDate"]').value,
        city: form.querySelector('[name="city"]').value.trim(),
        country: form.querySelector('[name="country"]').value
      };
      fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart: cart, participant: participant, paymentMethod: form.querySelector('[name="paymentMethod"]').value })
      }).then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) throw new Error(data.error || 'Gagal membuat transaksi.');
          return data;
        });
      }).then(function (data) {
        // Simpan ID saja untuk membantu pencarian setelah pembeli kembali dari Snap.
        try { localStorage.setItem('billio_pending_order', JSON.stringify({ orderId: data.orderId, email: participant.email })); } catch (e) {}
        if (!data.redirect_url) throw new Error('Midtrans tidak mengembalikan tautan pembayaran.');
        window.location.href = data.redirect_url;
      }).catch(function (error) {
        payBtn.disabled = false;
        payBtn.innerHTML = '<i class="fa-solid fa-lock"></i><span>Bayar Sekarang</span>';
        window.bxToast(error.message || 'Terjadi kesalahan saat menghubungi server.');
      });
    });
  }

  /* ---------- Confirmation panel ---------- */
  function showConfirmation(order) {
    var formWrap = document.getElementById('form-wrap');
    var recap = document.getElementById('order-recap');
    var payBtn = document.getElementById('pay-btn');
    var confirm = document.getElementById('confirmation');
    var breadcrumb = document.getElementById('breadcrumb-checkout');
    if (formWrap) formWrap.style.display = 'none';
    if (recap) recap.style.display = 'none';
    if (payBtn) payBtn.style.display = 'none';
    if (breadcrumb) breadcrumb.textContent = 'E-Ticket';
    if (confirm) {
      confirm.style.display = '';
      var qrData = order.ticketCode || ''; // Ticket code hanya diberikan API setelah status PAID terverifikasi.
      var pmLabel = { qris: 'QRIS', va: 'Virtual Account', cc: 'Kartu Kredit' }[order.paymentMethod] || order.paymentMethod;
      confirm.innerHTML =
        '<div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">' +
          '<div class="px-5 sm:px-7 py-6 bg-gradient-to-r from-[#38b6ff] to-[#0284c7] text-white text-center">' +
            '<div class="w-14 h-14 mx-auto rounded-full bg-white/20 flex items-center justify-center mb-3"><svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg></div>' +
            '<h2 class="text-xl sm:text-2xl font-black">Pembayaran Terverifikasi!</h2>' +
            '<p class="text-sm text-white/90 mt-1">E-Ticket Anda telah dibuat. Simpan nomor pesanan untuk penukaran wristband di lokasi.</p>' +
          '</div>' +
          '<div class="p-5 sm:p-7 space-y-5">' +
            '<div class="flex flex-col sm:flex-row gap-5 items-center">' +
              '<div class="shrink-0">' +
                '<img src="' + qrSrc(qrData) + '" alt="QR E-Ticket ' + escapeHtml(order.orderId) + '" class="w-44 h-44 rounded-xl border border-slate-200" width="176" height="176">' +
                '<p class="text-center text-[11px] text-slate-400 mt-1.5">Scan di lokasi acara</p>' +
              '</div>' +
              '<div class="flex-1 min-w-0 w-full space-y-2.5 text-sm">' +
                '<div class="flex justify-between gap-3"><span class="text-slate-400">Nomor Pesanan</span><span class="font-black text-slate-900">' + escapeHtml(order.orderId) + '</span></div>' +
                '<div class="flex justify-between gap-3"><span class="text-slate-400">Event</span><span class="font-semibold text-slate-900 text-right">' + escapeHtml(order.event.name) + '</span></div>' +
                '<div class="flex justify-between gap-3"><span class="text-slate-400">Tanggal</span><span class="font-semibold text-slate-900">' + escapeHtml(order.event.dateDisplay) + '</span></div>' +
                '<div class="flex justify-between gap-3"><span class="text-slate-400">Jumlah Tiket</span><span class="font-semibold text-slate-900">' + order.qty + ' tiket</span></div>' +
                '<div class="flex justify-between gap-3"><span class="text-slate-400">Metode Bayar</span><span class="font-semibold text-slate-900">' + pmLabel + '</span></div>' +
                '<div class="flex justify-between gap-3 pt-2 border-t border-slate-100"><span class="text-slate-500 font-medium">Total Dibayar</span><span class="font-black text-emerald-600 text-base">' + bxRupiah(order.total) + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="bg-slate-50 rounded-2xl p-4 text-xs text-slate-600 leading-relaxed">' +
              '<p class="font-bold text-slate-800 mb-1">Langkah selanjutnya:</p>' +
              '<ol class="list-decimal pl-4 space-y-1">' +
                '<li>Simpan QR Code ini dan tunjukkan bersama identitas asli saat masuk lokasi acara.</li>' +
                '<li> datang ke lokasi pada ' + escapeHtml(order.event.dateDisplay) + ', Open Gate ' + escapeHtml(order.event.openGate || '14:00 WITA') + '.</li>' +
                '<li>Tunjukkan QR Code &amp; identitas asli (KTP/Passport/SIM) saat penukaran wristband.</li>' +
              '</ol>' +
            '</div>' +
            '<div class="flex flex-col sm:flex-row gap-3">' +
              '<a href="check-registration.html" class="flex-1 py-3 bg-gradient-to-r from-[#38b6ff] to-[#0284c7] text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"><i class="fa-solid fa-magnifying-glass"></i> Cek Status Pesanan</a>' +
              '<a href="index.html" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2"><i class="fa-solid fa-house"></i> Kembali ke Beranda</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      confirm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------- Verify Midtrans return ---------- */
  function checkPaymentReturn() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'finish') return;
    var pending;
    try { pending = JSON.parse(localStorage.getItem('billio_pending_order') || 'null'); } catch (e) { pending = null; }
    var formWrap = document.getElementById('form-wrap');
    var recap = document.getElementById('order-recap');
    var payBtn = document.getElementById('pay-btn');
    var confirm = document.getElementById('confirmation');
    if (formWrap) formWrap.style.display = 'none';
    if (recap) recap.style.display = 'none';
    if (payBtn) payBtn.style.display = 'none';
    if (!confirm) return;
    confirm.style.display = '';
    if (!pending || !pending.orderId || !pending.email) {
      confirm.innerHTML = '<div class="bg-white rounded-2xl border border-slate-200 p-6"><h2 class="font-bold text-slate-900">Periksa status pesanan</h2><p class="text-sm text-slate-600 mt-2">Silakan buka halaman Cek Registrasi dan masukkan nomor pesanan serta email terdaftar.</p><a class="inline-flex mt-4 px-4 py-2 rounded-xl bg-sky-600 text-white font-bold" href="check-registration.html">Cek Registrasi</a></div>';
      return;
    }
    confirm.innerHTML = '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center"><div class="animate-pulse text-sky-600 font-bold">Memeriksa status pembayaran…</div><p class="text-xs text-slate-500 mt-2">Jangan tutup halaman ini.</p></div>';
    fetch('/api/order-status?order_id=' + encodeURIComponent(pending.orderId) + '&email=' + encodeURIComponent(pending.email), { cache: 'no-store' })
      .then(function (response) { return response.json().then(function (data) { if (!response.ok) throw new Error(data.error || 'Gagal memeriksa status.'); return data; }); })
      .then(function (data) {
        if (data.order.status === 'paid' && data.order.ticketCode) {
          showConfirmation(data.order);
          localStorage.removeItem('billio_pending_order');
          return;
        }
        var status = String(data.order.status || 'pending').toUpperCase();
        confirm.innerHTML = '<div class="bg-white rounded-2xl border border-amber-200 p-6"><h2 class="text-lg font-black text-slate-900">Pembayaran belum terkonfirmasi</h2><p class="text-sm text-slate-600 mt-2">Status pesanan: <strong>' + escapeHtml(status) + '</strong>. Jika Anda sudah membayar, tunggu notifikasi Midtrans lalu periksa kembali.</p><button id="retry-payment-status" class="mt-4 px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">Periksa Lagi</button><a class="inline-flex ml-2 mt-4 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold" href="check-registration.html">Cek Registrasi</a></div>';
        var retry = document.getElementById('retry-payment-status');
        if (retry) retry.addEventListener('click', checkPaymentReturn);
      })
      .catch(function (error) {
        confirm.innerHTML = '<div class="bg-white rounded-2xl border border-rose-200 p-6"><h2 class="font-bold text-slate-900">Status belum dapat diperiksa</h2><p class="text-sm text-slate-600 mt-2">' + escapeHtml(error.message) + '</p><a class="inline-flex mt-4 px-4 py-2 rounded-xl bg-sky-600 text-white font-bold" href="check-registration.html">Cek Registrasi</a></div>';
      });
  }

  /* ---------- helpers ---------- */
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (new URLSearchParams(window.location.search).get('payment') === 'finish') { checkPaymentReturn(); return; }
    renderRecap();
    initPaymentMethods();
    initSubmit();

    // CC number formatting
    var cc = document.querySelector('[name="ccNumber"]');
    if (cc) cc.addEventListener('input', function () {
      var v = cc.value.replace(/\D/g, '').slice(0, 16);
      cc.value = v.replace(/(.{4})/g, '$1 ').trim();
    });
    // phone digits only
    var phone = document.querySelector('[name="phone"]');
    if (phone) phone.addEventListener('input', function () {
      phone.value = phone.value.replace(/[^\d+\-\s]/g, '').slice(0, 20);
    });
  });
})();

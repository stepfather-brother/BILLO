/* BILLIO — server-verified order lookup. Requires order ID + registered email. */
(function () {
  'use strict';
  function rupiah(value) { return window.bxRupiah(Number(value || 0)); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function render(order) {
    var paid = order.status === 'paid';
    var status = paid ? '<span class="text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold">LUNAS</span>' : '<span class="text-amber-700 bg-amber-50 px-3 py-1 rounded-full text-xs font-bold">' + esc(String(order.status).toUpperCase()) + '</span>';
    var items = (order.items || []).map(function (item) {
      return '<div class="flex justify-between gap-3 text-xs"><span>' + esc(item.name) + ' × ' + Number(item.qty) + '</span><strong>' + rupiah(Number(item.price) * Number(item.qty)) + '</strong></div>';
    }).join('');
    var qr = paid && order.ticketCode ? '<img class="w-36 h-36 mx-auto rounded-xl border border-slate-200" alt="QR E-Ticket" src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=' + encodeURIComponent(order.ticketCode) + '">' : '<div class="rounded-xl bg-amber-50 p-4 text-center text-sm text-amber-800">QR e-ticket akan tersedia setelah pembayaran terverifikasi.</div>';
    return '<div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4"><div class="flex items-center justify-between gap-3"><h2 class="font-black text-slate-900">Detail Pesanan</h2>' + status + '</div>' +
      '<div class="grid sm:grid-cols-[auto_1fr] gap-5">' + (paid ? '<div>' + qr + '</div>' : '') + '<div class="space-y-2 text-sm">' +
      '<div class="flex justify-between gap-3"><span class="text-slate-500">Nomor Pesanan</span><strong>' + esc(order.orderId) + '</strong></div>' +
      '<div class="flex justify-between gap-3"><span class="text-slate-500">Event</span><strong class="text-right">' + esc(order.event?.name || '') + '</strong></div>' +
      '<div class="flex justify-between gap-3"><span class="text-slate-500">Peserta</span><strong>' + esc(order.participant?.fullname || '') + '</strong></div>' +
      '<div class="flex justify-between gap-3"><span class="text-slate-500">Tanggal</span><strong>' + esc(order.event?.dateDisplay || '') + '</strong></div>' +
      '<div class="border-t border-slate-100 pt-3 space-y-2">' + items + '</div>' +
      '<div class="flex justify-between border-t border-slate-100 pt-3"><span class="font-semibold">Total</span><strong class="text-emerald-700">' + rupiah(order.total) + '</strong></div></div></div>' +
      (paid ? '<p class="text-xs text-slate-500">Tunjukkan QR e-ticket dan identitas asli saat penukaran tiket.</p>' : '<p class="text-xs text-slate-500">Jika pembayaran baru dilakukan, tunggu notifikasi dari Midtrans lalu tekan Cek Pesanan kembali.</p>') + '</div>';
  }
  function init() {
    var btn = document.getElementById('lookup-btn');
    var idInput = document.getElementById('lookup-id');
    var emailInput = document.getElementById('lookup-email');
    var result = document.getElementById('lookup-result');
    if (!btn || !result) return;
    function run() {
      var id = idInput.value.trim();
      var email = emailInput.value.trim();
      if (!id || !email) {
        result.innerHTML = '<div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">Nomor pesanan dan email terdaftar wajib diisi.</div>';
        return;
      }
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa…';
      result.innerHTML = '';
      fetch('/api/order-status?order_id=' + encodeURIComponent(id) + '&email=' + encodeURIComponent(email), { cache: 'no-store' })
        .then(function (response) { return response.json().then(function (data) { if (!response.ok) throw new Error(data.error || 'Pesanan tidak ditemukan.'); return data; }); })
        .then(function (data) { result.innerHTML = render(data.order); })
        .catch(function (error) { result.innerHTML = '<div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm">' + esc(error.message) + '</div>'; })
        .finally(function () { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Cek Pesanan'; });
    }
    btn.addEventListener('click', run);
    [idInput, emailInput].forEach(function (input) { input.addEventListener('keydown', function (event) { if (event.key === 'Enter') run(); }); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();

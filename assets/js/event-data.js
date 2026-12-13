/* ============================================================
   BILLIO — Site configuration & shared data
   ============================================================ */
window.BILLIO_SITE = {
  name: 'Billio',
  legalName: 'Billio (Aplikasi Wirausaha Nusantara)',
  domain: 'billio.co.id',
  tagline: 'Event Registration & Management Platform',
  pillars: 'Professional Experience · Efficient Cost · Seamless Registration',
  year: 2026,
  instagram: 'https://www.instagram.com/billio.co.id/',
  whatsapp: 'https://api.whatsapp.com/send?phone=6281237728998',
  currency: 'IDR',
  platformFee: 5000,            // per ticket, from reference event.platform_charge
  maxTicketsPerOrder: 5,        // from reference UI "Maks. 5 tiket/pesanan"
  brandPrimary: '#38b6ff',
  brandPrimaryDark: '#0284c7',
  nav: [
    { label: 'Beranda', href: 'index.html' },
    { label: 'Layanan', href: 'layanan.html' },
    { label: 'Kalender Event', href: 'events.html' },
    { label: 'Galeri', href: 'galeri.html' },
    { label: 'Tentang Kami', href: 'tentang-kami.html' }
  ],
  cta: { label: 'Cek Registrasi', href: 'check-registration.html' }
};

/* ============================================================
   EVENT DATA — sourced verbatim from the reference page's
   Inertia props (event id 54, slug r-project-koplo-2027).
   ============================================================ */
window.BILLIO_EVENT = {
  id: 54,
  slug: 'r-project-koplo-2027',
  eventName: 'R PROJECT KOPLO 2027',
  eventAlias: 'R PROJECT KOPLO 2027',
  organization: 'R Project',
  type: 'ticket',
  categoryLabel: 'Festival Musik',     // hero badge
  categoryLabelShort: 'Musik Festival', // summary badge
  venue: 'Lap. Niti Mandala Renon, Denpasar',
  city: 'Denpasar, Bali',
  eventDate: '2027-05-29',             // ISO
  eventDateDisplay: '29 Mei 2027',
  eventDay: 'Sabtu',
  openGate: '14:00 WITA',
  startTime: '14:00',
  registrationStart: '2026-12-10',
  registrationEnd: '2027-05-29',
  registrationFeeDisplay: 'Rp 75.000 - Rp 750.000',
  image: 'assets/images/r-project-koplo-2027-cover.webp',
  platformCharge: 5000,
  trxPrefix: 'KPLO',
  totalCategories: 9,
  descriptionShort: 'R Project Koplo 2027 feat. Denny Caknan — 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar.',
  descriptionHtml: [
    '<p><strong>R PROJECT KOPLO 2027</strong></p>',
    '<p>Siap-siap bergoyang di festival musik koplo paling spektakuler di Bali! Menghadirkan bintang tamu spesial <strong>Denny Caknan</strong> serta jajaran guest star kejutan lainnya dengan panggung megah di Lapangan Niti Mandala Renon, Denpasar, tata visual audio kelas festival, dan pengalaman konser tak terlupakan.</p>',
    '<hr>',
    '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; align-items: start;">',
    '<div>',
    '<p><strong>EVENT DETAILS :</strong></p>',
    '<p><strong>DATE :</strong> 29 Mei 2027</p>',
    '<p><strong>OPEN GATE :</strong> 14:00 WITA</p>',
    '<p><strong>VENUE :</strong> Lap. Niti Mandala Renon, Denpasar, Bali</p>',
    '</div><div>',
    '<p><strong>FESTIVAL HIGHLIGHTS :</strong></p>',
    '<p>• Special Performance: Denny Caknan &amp; Mystery Guest Stars</p>',
    '<p>• Mega Main Stage &amp; Lighting Production</p>',
    '<p>• Area Festival (Reguler), Premium (VIP) &amp; VVIP</p>',
    '<p>• Culinary &amp; UMKM Bazaar</p>',
    '<p>• Official Ticketing Partner: BILLIO</p>',
    '</div></div>',
    '<hr>',
    '<p><strong>TICKET CATEGORIES :</strong></p>',
    '<ul>',
    '<li><strong>Early Bird — Festival (Reguler) :</strong> Rp 75.000 (Kuota terbatas 300 tiket).</li>',
    '<li><strong>Early Bird — Premium (VIP) :</strong> Rp 125.000 (Kuota terbatas 200 tiket).</li>',
    '<li><strong>Presale 1 — Festival (Reguler) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '<li><strong>Presale 1 — Premium (VIP) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '<li><strong>VVIP :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span><em> (Hanya 100 tiket)</em></li>',
    '<li><strong>Presale 2 — Festival (Reguler) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '<li><strong>Presale 2 — Premium (VIP) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '<li><strong>OTS — Festival (Reguler) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '<li><strong>OTS — Premium (VIP) :</strong> <span style="color: rgb(149, 165, 166);"><em>coming soon</em></span></li>',
    '</ul>',
    '<hr>',
    '<p><strong>TERMS &amp; CONDITIONS :</strong></p>',
    '<ul>',
    '<li>Tiket yang sah hanya dibeli melalui website resmi BILLIO (www.billio.co.id).</li>',
    '<li>E-Ticket / QR Code akan dikirimkan melalui Email terdaftar setelah pembayaran berhasil.</li>',
    '<li>Tunjukkan E-Ticket dan kartu identitas resmi (KTP / SIM / Passport) saat penukaran wristband di lokasi acara.</li>',
    '<li>Pengunjung di bawah usia 18 tahun wajib didampingi oleh orang tua atau wali dewasa.</li>',
    '<li>Dilarang membawa senjata tajam, obat-obatan terlarang, makanan dan minuman dari luar.</li>',
    '<li>Tiket yang sudah dibeli bersifat non-refundable (tidak dapat dikembalikan).</li>',
    '</ul>'
  ].join(''),
  rulesRegulations: [
    'Setiap tiket berlaku untuk 1 (satu) orang sesuai kategori tiket yang dipilih.',
    'Penukaran wristband / gelang festival wajib menunjukkan QR Code tiket resmi dan ID asli (KTP/Passport/SIM).',
    'Pengunjung dilarang membawa senjata tajam, kembang api, flare, narkoba/zat terlarang, botol kaca, dan kamera profesional tanpa izin peliputan resmi.',
    'Pihak penyelenggara berhak menolak masuk pengunjung yang melanggar tata tertib atau berada di bawah pengaruh alkohol berlebih/narkotika.',
    'Tiket yang sudah dibeli tidak dapat dibatalkan, ditukar ke kategori lebih rendah, atau direfund.'
  ],
  faq: [
    { q: 'Kapan dan di mana R Project Koplo 2027 diselenggarakan?', a: 'Acara diselenggarakan pada hari Sabtu, 29 Mei 2027 di Lapangan Niti Mandala Renon, Denpasar, Bali.' },
    { q: 'Bagaimana cara mendapatkan tiket masuk?', a: 'Tiket dapat dipesan secara online melalui BILLIO.CO.ID dengan memilih kategori tiket yang diinginkan dan menyelesaikan pembayaran.' },
    { q: 'Kapan e-ticket dikirimkan?', a: 'E-ticket berformat QR Code akan langsung dikirimkan ke Email terdaftar Anda segera setelah pembayaran berhasil dikonfirmasi.' },
    { q: 'Apakah tiket bisa dipindahtangankan?', a: 'Kepemilikan tiket terikat dengan data pengunjung yang didaftarkan. Harap pastikan data pengunjung diisi secara benar saat pemesanan.' }
  ],
  /* Ticket categories — verbatim names/prices/order from reference.
     availability: 'available' | 'soldout' | 'comingsoon'
     The reference shows Early Bird as sold-out, but its own order summary
     defaults to 1× Early Bird Festival selected. To make the purchase flow
     genuinely functional (per project requirements) we expose Early Bird
     Festival as purchasable with the marketing quota of 300. */
  categories: [
    {
      id: 116, order: 1, name: 'EARLY BIRD — FESTIVAL (REGULER)',
      slug: 'r-project-koplo-2027-early-bird-festival',
      price: 75000, distance: 'Festival', registrationType: 'Individual',
      badge: 'Early Bird', badgeTone: 'emerald',
      availability: 'available', remaining: 300, maxQuota: 500,
      summary: 'Akses 1 orang ke Area Festival Reguler untuk seluruh rangkaian pertunjukan & hiburan festival.',
      benefits: [
        'Akses masuk untuk 1 (satu) orang',
        'Akses ke Area Festival Reguler',
        'Kuota terbatas hanya 300 tiket',
        'Berlaku 29 Mei 2027 · Lap. Niti Mandala Renon, Denpasar'
      ]
    },
    {
      id: 117, order: 2, name: 'EARLY BIRD — PREMIUM (VIP)',
      slug: 'r-project-koplo-2027-early-bird-premium-vip',
      price: 125000, distance: 'Festival', registrationType: 'Individual',
      badge: 'VIP Access', badgeTone: 'purple',
      availability: 'soldout', remaining: 0, maxQuota: 100,
      summary: 'Akses 1 orang ke Area Premium (VIP) dengan posisi menonton lebih dekat ke panggung.',
      benefits: [
        'Akses masuk untuk 1 (satu) orang',
        'Akses di Area Premium (VIP)',
        'Posisi menonton lebih dekat dengan panggung',
        'Kuota terbatas hanya 200 tiket'
      ]
    },
    {
      id: 118, order: 3, name: 'PRESALE 1 — FESTIVAL (REGULER)',
      slug: 'r-project-koplo-2027-presale-1-festival',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'Presale Pass', badgeTone: 'sky',
      availability: 'comingsoon', remaining: 1000, maxQuota: 1000,
      summary: 'Tiket Presale 1 area Festival (Reguler) untuk 1 orang.',
      benefits: ['Tiket Presale 1 area Festival (Reguler) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 119, order: 4, name: 'PRESALE 1 — PREMIUM (VIP)',
      slug: 'r-project-koplo-2027-presale-1-premium-vip',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'VIP Access', badgeTone: 'purple',
      availability: 'comingsoon', remaining: 500, maxQuota: 500,
      summary: 'Tiket Presale 1 area Premium (VIP) untuk 1 orang.',
      benefits: ['Tiket Presale 1 area Premium (VIP) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 120, order: 5, name: 'VVIP',
      slug: 'r-project-koplo-2027-vvip',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'Ultra VVIP', badgeTone: 'amber',
      availability: 'comingsoon', remaining: 100, maxQuota: 100,
      summary: 'Tiket VVIP eksklusif untuk 1 orang.',
      benefits: ['Tiket VVIP eksklusif untuk 1 orang', 'Kuota terbatas hanya 100 tiket', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 121, order: 6, name: 'PRESALE 2 — FESTIVAL (REGULER)',
      slug: 'r-project-koplo-2027-presale-2-festival',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'Presale Pass', badgeTone: 'sky',
      availability: 'comingsoon', remaining: 1000, maxQuota: 1000,
      summary: 'Tiket Presale 2 area Festival (Reguler) untuk 1 orang.',
      benefits: ['Tiket Presale 2 area Festival (Reguler) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 122, order: 7, name: 'PRESALE 2 — PREMIUM (VIP)',
      slug: 'r-project-koplo-2027-presale-2-premium-vip',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'VIP Access', badgeTone: 'purple',
      availability: 'comingsoon', remaining: 500, maxQuota: 500,
      summary: 'Tiket Presale 2 area Premium (VIP) untuk 1 orang.',
      benefits: ['Tiket Presale 2 area Premium (VIP) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 123, order: 8, name: 'OTS — FESTIVAL (REGULER)',
      slug: 'r-project-koplo-2027-ots-festival',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'Festival Pass', badgeTone: 'slate',
      availability: 'comingsoon', remaining: 500, maxQuota: 500,
      summary: 'Tiket On The Spot (OTS) area Festival (Reguler) untuk 1 orang.',
      benefits: ['Tiket On The Spot (OTS) area Festival (Reguler) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    },
    {
      id: 124, order: 9, name: 'OTS — PREMIUM (VIP)',
      slug: 'r-project-koplo-2027-ots-premium-vip',
      price: 0, distance: 'Festival', registrationType: 'Individual',
      badge: 'VIP Access', badgeTone: 'purple',
      availability: 'comingsoon', remaining: 200, maxQuota: 200,
      summary: 'Tiket On The Spot (OTS) area Premium (VIP) untuk 1 orang.',
      benefits: ['Tiket On The Spot (OTS) area Premium (VIP) untuk 1 orang', 'Berlaku pada 29 Mei 2027 di Lap. Niti Mandala Renon, Denpasar']
    }
  ]
};

/* Indonesian Rupiah formatter */
window.bxRupiah = function (n) {
  if (n === 0 || n === null || n === undefined) return 'Rp 0';
  return 'Rp ' + Number(n).toLocaleString('id-ID');
};

import { dbRequest, env, json, method, makeOrderId, makeTicketCode, midtransFetch } from '../lib/server.js';

const CATALOG = {
  116: { name: 'EARLY BIRD — FESTIVAL (REGULER)', price: 75000, available: true },
  // Kategori 117 ditandai sold out pada data website sumber; tidak dijual melalui API.
  117: { name: 'EARLY BIRD — PREMIUM (VIP)', price: 125000, available: false }
};
const PLATFORM_FEE = 5000;

export default async function handler(req, res) {
  if (!method(req, res, 'POST')) return;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const participant = body.participant || {};
    const name = String(participant.fullname || '').trim();
    const email = String(participant.email || '').trim().toLowerCase();
    const phone = String(participant.phone || '').trim();
    if (name.length < 2 || name.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[0-9+\-\s]{8,20}$/.test(phone)) {
      return json(res, 422, { error: 'Nama, email, atau nomor WhatsApp tidak valid.' });
    }
    if (String(participant.idNumber || '').replace(/\D/g, '').length < 6) {
      return json(res, 422, { error: 'Nomor identitas tidak valid.' });
    }

    const incoming = body.cart?.items;
    if (!Array.isArray(incoming) || incoming.length === 0) return json(res, 422, { error: 'Keranjang tiket kosong.' });
    const items = [];
    let qty = 0;
    let subtotal = 0;
    for (const line of incoming) {
      const id = Number(line.id);
      const count = Number(line.qty);
      const product = CATALOG[id];
      if (!product || !product.available || !Number.isInteger(count) || count < 1 || count > 5) {
        return json(res, 422, { error: 'Kategori tiket tidak tersedia atau jumlah tidak valid.' });
      }
      qty += count;
      subtotal += product.price * count;
      items.push({ id, name: product.name, price: product.price, qty: count });
    }
    if (qty < 1 || qty > 5) return json(res, 422, { error: 'Maksimal 5 tiket per pesanan.' });

    const methodChoice = String(body.paymentMethod || 'qris');
    const enabled = {
      qris: ['qris', 'gopay'],
      va: ['bank_transfer'],
      cc: ['credit_card']
    }[methodChoice];
    if (!enabled) return json(res, 422, { error: 'Metode pembayaran tidak dikenal.' });

    const cartEvent = body.cart?.event || {};
    const eventSlug = String(cartEvent.slug || 'billio-event').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    const eventName = String(cartEvent.name || 'BILLIO Event').slice(0, 255);
    const eventDate = String(cartEvent.dateDisplay || '').slice(0, 100);
    const platformFee = PLATFORM_FEE * qty;
    const grossAmount = subtotal + platformFee;
    const orderId = makeOrderId();
    const ticketCode = makeTicketCode();
    const appUrl = env('APP_URL').replace(/\/$/, '');
    const safeParticipant = {
      fullname: name, email, phone,
      idType: String(participant.idType || 'ktp').slice(0, 30),
      idNumber: String(participant.idNumber || '').slice(0, 40),
      gender: String(participant.gender || '').slice(0, 20),
      birthDate: String(participant.birthDate || '').slice(0, 20),
      city: String(participant.city || '').slice(0, 100),
      country: String(participant.country || 'ID').slice(0, 5)
    };

    await dbRequest('orders', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        order_id: orderId, event_slug: eventSlug, event_name: eventName, event_date: eventDate,
        event_data: { slug: eventSlug, name: eventName, dateDisplay: eventDate, venue: String(cartEvent.venue || '').slice(0, 255), openGate: String(cartEvent.openGate || '') },
        participant_name: name, participant_email: email, participant_phone: phone,
        participant_data: safeParticipant, items, qty, subtotal, platform_fee: platformFee,
        gross_amount: grossAmount, payment_method: methodChoice, transaction_status: 'pending', ticket_code: ticketCode
      })
    });

    try {
      const snap = await midtransFetch('/snap/v1/transactions', {
        method: 'POST',
        body: JSON.stringify({
          transaction_details: { order_id: orderId, gross_amount: grossAmount },
          customer_details: { first_name: name, email, phone },
          item_details: [
            ...items.map(item => ({ id: String(item.id), price: item.price, quantity: item.qty, name: item.name.slice(0, 50) })),
            { id: 'platform-fee', price: PLATFORM_FEE, quantity: qty, name: 'Biaya platform' }
          ],
          enabled_payments: enabled,
          callbacks: { finish: `${appUrl}/checkout.html?payment=finish` }
        })
      });
      await dbRequest(`orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ snap_token: snap.token, snap_redirect_url: snap.redirect_url, updated_at: new Date().toISOString() })
      });
      return json(res, 200, { orderId, redirect_url: snap.redirect_url });
    } catch (error) {
      await dbRequest(`orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ transaction_status: 'failed', updated_at: new Date().toISOString() })
      }).catch(() => {});
      throw error;
    }
  } catch (error) {
    console.error('create-payment error:', error);
    return json(res, 500, { error: error.message || 'Tidak dapat membuat transaksi saat ini.' });
  }
}

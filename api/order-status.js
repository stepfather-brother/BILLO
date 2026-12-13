import { dbRequest, json, method, normalizeEmail } from '../lib/server.js';

export default async function handler(req, res) {
  if (!method(req, res, 'GET')) return;
  try {
    const orderId = String(req.query?.order_id || '').trim();
    const email = normalizeEmail(req.query?.email);
    if (!/^BILLIO-[A-Z0-9-]{8,40}$/.test(orderId) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json(res, 422, { error: 'Nomor pesanan dan email terdaftar wajib diisi.' });
    }
    const rows = await dbRequest(`orders?order_id=eq.${encodeURIComponent(orderId)}&participant_email=eq.${encodeURIComponent(email)}&select=order_id,event_slug,event_name,event_date,event_data,participant_name,participant_email,participant_data,items,qty,gross_amount,payment_method,transaction_status,paid_at,ticket_code&limit=1`);
    const row = rows?.[0];
    if (!row) return json(res, 404, { error: 'Pesanan tidak ditemukan. Periksa nomor pesanan dan email.' });
    const paid = row.transaction_status === 'paid';
    return json(res, 200, {
      order: {
        orderId: row.order_id,
        event: row.event_data || { slug: row.event_slug, name: row.event_name, dateDisplay: row.event_date },
        participant: row.participant_data || { fullname: row.participant_name, email: row.participant_email },
        items: row.items,
        qty: row.qty,
        total: Number(row.gross_amount),
        paymentMethod: row.payment_method,
        status: row.transaction_status,
        paidAt: row.paid_at,
        ticketCode: paid ? row.ticket_code : null
      }
    });
  } catch (error) {
    console.error('order-status error:', error);
    return json(res, 500, { error: 'Tidak dapat memeriksa pesanan saat ini.' });
  }
}

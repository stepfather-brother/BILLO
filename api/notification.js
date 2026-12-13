import crypto from 'node:crypto';
import { dbRequest, env, json, method, midtransFetch } from '../lib/server.js';

const STATUS_MAP = {
  settlement: 'paid', pending: 'pending', deny: 'failed', cancel: 'cancelled',
  expire: 'expired', refund: 'refunded', partial_refund: 'partially_refunded'
};

export default async function handler(req, res) {
  if (!method(req, res, 'POST')) return;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const orderId = String(body.order_id || '');
    const statusCode = String(body.status_code || '');
    const grossAmount = String(body.gross_amount || '');
    const signature = String(body.signature_key || '');
    if (!orderId || !statusCode || !grossAmount || !signature) return json(res, 400, { error: 'Payload not lengkap.' });

    const signatureKey = env('MIDTRANS_SERVER_KEY');
    const expected = crypto.createHash('sha512').update(orderId + statusCode + grossAmount + signatureKey).digest('hex');
    const a = Buffer.from(expected); const b = Buffer.from(signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(res, 403, { error: 'Signature tidak valid.' });

    const rows = await dbRequest(`orders?order_id=eq.${encodeURIComponent(orderId)}&select=order_id,gross_amount,transaction_status`);
    const order = rows?.[0];
    if (!order) return json(res, 404, { error: 'Pesanan tidak ditemukan.' });
    if (Number(grossAmount) !== Number(order.gross_amount)) return json(res, 400, { error: 'Nominal notifikasi tidak cocok.' });

    // Verifikasi ulang status langsung ke Midtrans (server-to-server).
    const verified = await midtransFetch(`/v2/${encodeURIComponent(orderId)}/status`, { method: 'GET' });
    if (String(verified.order_id) !== orderId || Number(verified.gross_amount) !== Number(order.gross_amount)) {
      return json(res, 400, { error: 'Data transaksi Midtrans tidak cocok.' });
    }
    let state = STATUS_MAP[verified.transaction_status] || 'pending';
    if (verified.transaction_status === 'capture') {
      state = verified.fraud_status === 'accept' ? 'paid' : 'pending';
    }
    // Jangan turunkan status paid akibat notifikasi pending yang datang terlambat.
    if (order.transaction_status === 'paid' && state !== 'refunded' && state !== 'partially_refunded') state = 'paid';
    const patch = {
      transaction_status: state,
      transaction_id: verified.transaction_id || body.transaction_id || null,
      updated_at: new Date().toISOString()
    };
    if (state === 'paid') patch.paid_at = new Date().toISOString();
    await dbRequest(`orders?order_id=eq.${encodeURIComponent(orderId)}`, {
      method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch)
    });
    return json(res, 200, { received: true });
  } catch (error) {
    console.error('notification error:', error);
    return json(res, 500, { error: 'Gagal memproses notifikasi.' });
  }
}

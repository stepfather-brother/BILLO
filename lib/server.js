import crypto from 'node:crypto';

export function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(body));
}

export function method(req, res, expected) {
  if (req.method !== expected) {
    res.setHeader('Allow', expected);
    json(res, 405, { error: 'Method tidak diizinkan.' });
    return false;
  }
  return true;
}

export function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} belum diatur di Vercel.`);
  return value;
}

export function supabaseConfig() {
  return { url: env('SUPABASE_URL').replace(/\/$/, ''), key: env('SUPABASE_SERVICE_ROLE_KEY') };
}

export async function dbRequest(path, options = {}) {
  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    console.error('Supabase request failed:', response.status, data);
    throw new Error('Database belum siap atau permintaan database gagal. Periksa schema dan environment variables.');
  }
  return data;
}

export function midtransBase() {
  return process.env.MIDTRANS_IS_PRODUCTION === 'true'
    ? 'https://api.midtrans.com'
    : 'https://api.sandbox.midtrans.com';
}

export function midtransAuth() {
  return `Basic ${Buffer.from(`${env('MIDTRANS_SERVER_KEY')}:`).toString('base64')}`;
}

export async function midtransFetch(path, options = {}) {
  const response = await fetch(`${midtransBase()}${path}`, {
    ...options,
    headers: {
      Authorization: midtransAuth(),
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('Midtrans API failed:', response.status, data);
    throw new Error('Midtrans gagal memproses transaksi. Periksa kredensial dan konfigurasi Sandbox.');
  }
  return data;
}

export function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

export function makeOrderId() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `BILLIO-${date}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function makeTicketCode() {
  return crypto.randomBytes(24).toString('hex');
}

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

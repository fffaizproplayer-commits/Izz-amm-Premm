import { getOrder, setOrder, pushRiwayat } from '../../../lib/db';

const AM_API_KEY = process.env.AM_API_KEY;
const AM_BASE_URL = process.env.AM_BASE_URL || 'https://api.jerexd.my.id/api/am';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { orderCode, link } = req.body;
  const order = await getOrder(orderCode);
  if (!order) return res.status(404).json({ success: false, message: 'Order gak ketemu' });

  if (!/^https?:\/\//i.test(link || '')) {
    return res.status(400).json({ success: false, message: 'Link-nya kayaknya belum valid deh' });
  }

  const url = `${AM_BASE_URL}/verif?apikey=${AM_API_KEY}&email=${encodeURIComponent(order.email)}&link=${encodeURIComponent(link)}`;
  const r = await fetch(url);
  const json = await r.json();

  if (!json?.status) {
    return res.status(400).json({ success: false, message: json?.message || 'Verifikasi gagal, cek lagi link-nya' });
  }

  order.status = 'selesai';
  await setOrder(order.orderCode, order);
  await pushRiwayat({ orderCode: order.orderCode, produk: order.nama, harga: order.harga, status: 'selesai', email: order.email, waktu: Date.now() });
  return res.status(200).json({ success: true });
}

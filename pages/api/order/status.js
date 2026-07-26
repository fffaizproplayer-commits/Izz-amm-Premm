import { checkPayment } from '../../../lib/paymentGateway';
import { getOrder, setOrder, pushRiwayat } from '../../../lib/db';
import { PANEL_PACKAGE_MAP } from '../../../lib/products';

const AM_API_KEY = process.env.AM_API_KEY;
const AM_BASE_URL = process.env.AM_BASE_URL || 'https://api.jerexd.my.id/api/am';
const PANEL_API_KEY = process.env.PANEL_API_KEY;
const PANEL_CREATE_URL = process.env.PANEL_CREATE_URL || 'https://api.jerexd.my.id/api/panel/create';

export default async function handler(req, res) {
  const { orderCode } = req.query;
  const order = await getOrder(orderCode);
  if (!order) return res.status(404).json({ success: false, message: 'Order gak ketemu / udah expired' });

  if (order.status === 'selesai' || order.status === 'menunggu_verifikasi') {
    return res.status(200).json({ success: true, data: order });
  }

  const status = await checkPayment(order.depositId);
  if (status.status !== 'success' && status.status !== 'already') {
    return res.status(200).json({ success: true, data: { ...order, paymentStatus: status.status } });
  }

  try {
    if (order.produkId === 'ampremprivate') {
      await fetch(`${AM_BASE_URL}/send?apikey=${AM_API_KEY}&email=${encodeURIComponent(order.email)}`);
      order.status = 'menunggu_verifikasi';
    } else if (order.produkId.startsWith('amprem')) {
      order.status = 'selesai';
    } else if (order.produkId.startsWith('panel')) {
      const pkg = PANEL_PACKAGE_MAP[order.produkId];
      const r = await fetch(PANEL_CREATE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apikey: PANEL_API_KEY,
          username: order.panelInfo.username,
          password: order.panelInfo.password,
          package: pkg,
          docker: order.panelInfo.docker,
        }),
      });
      order.panelResult = await r.json();
      order.status = 'selesai';
    } else {
      order.status = 'selesai';
    }

    await setOrder(orderCode, order);
    await pushRiwayat({ orderCode, produk: order.nama, harga: order.harga, status: order.status, waktu: Date.now() });
    return res.status(200).json({ success: true, data: order });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
}

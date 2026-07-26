import { PRODUK } from '../../../lib/products';
import { getMainProduk, setOrder, pushRiwayat } from '../../../lib/db';
import { paymentGateway } from '../../../lib/paymentGateway';

function genOrderCode() {
  return 'ORD' + Math.random().toString(36).slice(2, 8).toUpperCase();
}
function formatRp(n) {
  return 'Rp' + Number(n).toLocaleString('id-ID');
}

const OWNER_WA = process.env.OWNER_WA_NUMBER || '6283154975704';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { produkId, email, panelInfo } = req.body;

  const produk = PRODUK.find(p => p.id === produkId);
  if (!produk) return res.status(404).json({ success: false, message: 'Produk gak ketemu' });

  const mained = await getMainProduk();
  if (mained.includes(produkId)) {
    return res.status(400).json({ success: false, message: 'Waduh produk ini lagi off dulu sementara, coba produk lain ya' });
  }

  const orderCode = genOrderCode();

  // Produk tanpa harga tetap (nego) -> langsung chat owner
  if (!produk.harga) {
    const text = `Haii kak, mau tanya-tanya soal *${produk.nama}* dong 👀 (kode: ${orderCode}). Boleh dibantu kak?`;
    return res.status(200).json({ success: true, tipe: 'nego', orderCode, waLink: `https://wa.me/${OWNER_WA}?text=${encodeURIComponent(text)}` });
  }

  // Tipe simple -> chat owner langsung, gak checkout QRIS di web
  if (produk.tipe === 'simple') {
    const text = `Haii kak 👋 mau order *${produk.nama}* (${formatRp(produk.harga)}) nih, kode: ${orderCode}. Gas dibantu ya kak, makasii banyak~`;
    await pushRiwayat({ orderCode, produk: produk.nama, harga: produk.harga, status: 'menunggu_chat', waktu: Date.now() });
    return res.status(200).json({ success: true, tipe: 'simple', orderCode, waLink: `https://wa.me/${OWNER_WA}?text=${encodeURIComponent(text)}` });
  }

  // Validasi data tambahan sebelum bikin QRIS
  if (produk.id === 'ampremprivate' && !email) {
    return res.status(400).json({ success: false, message: 'Email dibutuhin dulu buat produk ini' });
  }
  if (produk.tipe === 'panel' && (!panelInfo?.username || !panelInfo?.password || !panelInfo?.docker)) {
    return res.status(400).json({ success: false, message: 'Username, password, sama docker wajib diisi ya' });
  }

  // Complex & panel -> checkout QRIS di web
  const deposit = await paymentGateway(produk.harga);

  const order = {
    orderCode,
    produkId: produk.id,
    nama: produk.nama,
    harga: produk.harga,
    email: email || null,
    panelInfo: panelInfo || null,
    depositId: deposit.depositId,
    status: 'menunggu_bayar',
    createdAt: Date.now(),
  };
  await setOrder(orderCode, order);

  return res.status(200).json({
    success: true,
    tipe: produk.tipe,
    orderCode,
    depositId: deposit.depositId,
    qr: deposit.qr,
    qrString: deposit.qrString,
    expiredAt: deposit.expiredAt,
  });
}

import { PRODUK } from '../../lib/products';
import { getMainProduk } from '../../lib/db';

export default async function handler(req, res) {
  const mained = await getMainProduk();
  const data = PRODUK.map(p => ({ ...p, mained: mained.includes(p.id) }));
  res.status(200).json({ success: true, data });
}

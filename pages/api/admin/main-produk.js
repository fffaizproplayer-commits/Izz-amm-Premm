import { isAdmin } from '../../../lib/adminAuth';
import { getMainProduk, setMainProduk } from '../../../lib/db';

export default async function handler(req, res) {
  if (!isAdmin(req)) return res.status(401).json({ success: false, message: 'Unauthorized' });

  if (req.method === 'GET') {
    return res.status(200).json({ success: true, data: await getMainProduk() });
  }

  if (req.method === 'POST') {
    const { produkId, action } = req.body; // action: 'main' | 'unmain'
    let list = await getMainProduk();
    if (action === 'main' && !list.includes(produkId)) list.push(produkId);
    if (action === 'unmain') list = list.filter(id => id !== produkId);
    await setMainProduk(list);
    return res.status(200).json({ success: true, data: list });
  }

  return res.status(405).end();
}

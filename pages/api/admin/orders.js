import { isAdmin } from '../../../lib/adminAuth';
import { getRiwayat } from '../../../lib/db';

export default async function handler(req, res) {
  if (!isAdmin(req)) return res.status(401).json({ success: false, message: 'Unauthorized' });
  const data = await getRiwayat();
  res.status(200).json({ success: true, data: data.slice().reverse() });
}

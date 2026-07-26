import { getOrder } from '../../../lib/db';

export default async function handler(req, res) {
  const { orderCode } = req.query;
  const order = await getOrder(orderCode);
  if (!order) return res.status(404).json({ success: false, message: 'Order gak ketemu / udah expired' });
  return res.status(200).json({ success: true, data: order });
}

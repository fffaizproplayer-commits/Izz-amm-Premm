import axios from "axios";

const API_KEY = process.env.PAYMENT_API_KEY;
const BASE_URL = process.env.PAYMENT_BASE_URL || "https://ramashop.my.id/api/public";

const headers = { "X-API-Key": API_KEY };

export async function paymentGateway(amount) {
  const { data } = await axios.post(
    `${BASE_URL}/deposit/create`,
    { amount, method: "qris" },
    { headers }
  );
  if (!data.success) throw new Error(data.message || "Gagal membuat deposit");
  const deposit = data.data;
  return {
    depositId: deposit.depositId,
    amount: deposit.amount,
    qr: deposit.qrImage || deposit.qr || deposit.qris,
    qrString: deposit.qrString,
    expiredAt: deposit.expiredAt,
    raw: deposit,
  };
}

export async function checkPayment(depositId) {
  const { data } = await axios.get(`${BASE_URL}/deposit/status/${depositId}`, { headers });
  if (!data.success) throw new Error(data.message || "Gagal cek status");
  return data.data;
}

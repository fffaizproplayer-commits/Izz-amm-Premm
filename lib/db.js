import { kv } from '@vercel/kv';

const RIWAYAT_KEY = 'riwayat-order';
const MAIN_PRODUK_KEY = 'main-produk';

export async function getRiwayat() {
  return (await kv.get(RIWAYAT_KEY)) || [];
}

export async function pushRiwayat(entry) {
  const data = await getRiwayat();
  data.push(entry);
  await kv.set(RIWAYAT_KEY, data);
  return data;
}

export async function getMainProduk() {
  return (await kv.get(MAIN_PRODUK_KEY)) || [];
}

export async function setMainProduk(list) {
  await kv.set(MAIN_PRODUK_KEY, list);
}

export async function getOrder(orderCode) {
  return await kv.get(`order:${orderCode}`);
}

export async function setOrder(orderCode, data) {
  // Expire otomatis abis 30 menit, sama kayak alur invoice lama
  await kv.set(`order:${orderCode}`, data, { ex: 60 * 30 });
}

export const PRODUK = [
  { id: 'editscript', nama: 'Jasa Edit Script', harga: null, tipe: 'simple', desc: 'Perbaikan / custom fitur script bot kamu' },
  { id: 'scriptwa', nama: 'Script WhatsApp Bot', harga: 15000, tipe: 'simple', desc: 'Base script bot WA siap pakai' },
  { id: 'jpmantidetect', nama: 'Script Bot JPM Anti Detect', harga: 10000, tipe: 'simple', desc: 'Anti kedetect, aman buat jpm-an' },
  { id: 'geminipro', nama: 'Gemini Pro Via Invite', harga: 15000, tipe: 'simple', desc: 'Aktivasi Gemini Pro lewat link invite' },
  { id: 'ampremprivate', nama: 'AM Premium Private', harga: 3000, tipe: 'complex', desc: 'Akun pribadi, gak dishare ke siapa pun' },
  { id: 'ampremsharing', nama: 'AM Premium Sharing', harga: 5000, tipe: 'complex', desc: 'Akun sharing, harga lebih hemat' },
  { id: 'ampremreseller', nama: 'Reseller AM Premium', harga: 10000, tipe: 'complex', desc: 'Buat dijual ulang, gabung grup reseller' },
  { id: 'panel1gb', nama: 'Panel 1GB', harga: 1000, tipe: 'panel', desc: 'RAM 1GB, cocok buat bot ringan' },
  { id: 'panel2gb', nama: 'Panel 2GB', harga: 2000, tipe: 'panel', desc: 'RAM 2GB' },
  { id: 'panel3gb', nama: 'Panel 3GB', harga: 3000, tipe: 'panel', desc: 'RAM 3GB' },
  { id: 'panel4gb', nama: 'Panel 4GB', harga: 4000, tipe: 'panel', desc: 'RAM 4GB' },
  { id: 'panel5gb', nama: 'Panel 5GB', harga: 5000, tipe: 'panel', desc: 'RAM 5GB' },
  { id: 'panel6gb', nama: 'Panel 6GB', harga: 6000, tipe: 'panel', desc: 'RAM 6GB' },
  { id: 'panel7gb', nama: 'Panel 7GB', harga: 7000, tipe: 'panel', desc: 'RAM 7GB' },
  { id: 'panelunlimited', nama: 'Panel Unlimited', harga: 13000, tipe: 'panel', desc: 'RAM unlimited, buat project gede' },
];

export const PANEL_PACKAGE_MAP = {
  panel1gb: '1gb', panel2gb: '2gb', panel3gb: '3gb', panel4gb: '4gb',
  panel5gb: '5gb', panel6gb: '6gb', panel7gb: '7gb', panelunlimited: 'unli',
};

export const PANEL_DOCKERS = ['18', '20', '24'];

export const KATEGORI_LABEL = {
  simple: 'Script & Jasa',
  complex: 'AM Premium',
  panel: 'Panel Hosting',
};

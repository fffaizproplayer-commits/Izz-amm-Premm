import Head from 'next/head';
import { useEffect, useState, useRef } from 'react';
import { KATEGORI_LABEL, PANEL_DOCKERS } from '../lib/products';

function formatRp(n) {
  if (n === null || n === undefined) return 'Nego';
  return 'Rp' + Number(n).toLocaleString('id-ID');
}

export default function Home() {
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null); // produk yang lagi diorder
  const [step, setStep] = useState('form'); // form | qr | done | link | error
  const [form, setForm] = useState({ email: '', username: '', password: '', docker: PANEL_DOCKERS[0] });
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const pollRef = useRef(null);

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(res => setProduk(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    return () => clearInterval(pollRef.current);
  }, []);

  function openOrder(p) {
    setActive(p);
    setStep('form');
    setErr('');
    setForm({ email: '', username: '', password: '', docker: PANEL_DOCKERS[0] });
    setOrder(null);
  }

  function closeModal() {
    clearInterval(pollRef.current);
    setActive(null);
  }

  async function submitOrder() {
    setErr('');
    setBusy(true);
    try {
      const body = { produkId: active.id };
      if (active.id === 'ampremprivate') body.email = form.email;
      if (active.tipe === 'panel') body.panelInfo = { username: form.username, password: form.password, docker: form.docker };

      const r = await fetch('/api/order/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const res = await r.json();
      if (!res.success) throw new Error(res.message);

      if (res.tipe === 'nego' || res.tipe === 'simple') {
        window.open(res.waLink, '_blank');
        setOrder(res);
        setStep('done');
      } else {
        setOrder(res);
        setStep('qr');
        startPolling(res.orderCode, active.id);
      }
    } catch (e) {
      setErr(e.message || 'Gagal bikin order, coba lagi ya');
    } finally {
      setBusy(false);
    }
  }

  function startPolling(orderCode, produkId) {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const r = await fetch(`/api/order/status?orderCode=${orderCode}`);
        const res = await r.json();
        if (!res.success) return;
        if (res.data.status === 'menunggu_verifikasi') {
          clearInterval(pollRef.current);
          setOrder(res.data);
          setStep('link');
        } else if (res.data.status === 'selesai') {
          clearInterval(pollRef.current);
          setOrder(res.data);
          setStep('done');
        }
      } catch {}
    }, 6000);
  }

  async function submitLink() {
    setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/order/verify-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderCode: order.orderCode, link: linkInput }),
      });
      const res = await r.json();
      if (!res.success) throw new Error(res.message);
      setStep('done');
    } catch (e) {
      setErr(e.message || 'Gagal verifikasi, coba kirim ulang link-nya');
    } finally {
      setBusy(false);
    }
  }

  const grouped = ['simple', 'complex', 'panel'].map(tipe => ({
    tipe,
    items: produk.filter(p => p.tipe === tipe),
  })).filter(g => g.items.length);

  return (
    <>
      <Head>
        <title>Izz Store — Script, AM Premium & Panel Hosting</title>
        <meta name="description" content="Store resmi Izz — script WhatsApp bot, AM Premium, dan panel hosting. Order gampang, proses cepet." />
      </Head>

      <div className="bg-blobs">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <nav className="navbar">
        <div className="container navbar-inner">
          <div className="brand"><span className="brand-dot" />Izz Store</div>
          <a href="/admin" className="nav-admin-btn">Admin</a>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <span className="charm-tag">toko kecil, niat gede</span>
          <h1>Script, akun premium,<br /><span>& panel hosting</span> dalam satu tempat</h1>
          <p>Semua kebutuhan bot WhatsApp kamu ada di sini. Tinggal pilih, order, beres~</p>
          <div className="hero-cta">
            <a href="#produk" className="btn btn-primary">Lihat Produk</a>
            <a href={`https://wa.me/6283154975704`} target="_blank" rel="noreferrer" className="btn btn-ghost">Chat Owner</a>
          </div>
        </div>
      </header>

      <main id="produk" className="section">
        <div className="container">
          <div className="section-head">
            <span className="charm-tag">katalog</span>
            <h2>Pilih produk kamu</h2>
            <p>Klik produk buat mulai order</p>
          </div>

          {loading && <p style={{ textAlign: 'center', color: 'var(--muted)' }}>Lagi ambil daftar produk...</p>}

          {grouped.map(g => (
            <div className="cat-block" key={g.tipe}>
              <div className="cat-title"><span className="bar" />{KATEGORI_LABEL[g.tipe]}</div>
              <div className="grid">
                {g.items.map(p => (
                  <div className="card" key={p.id} onClick={() => !p.mained && openOrder(p)} style={{ cursor: p.mained ? 'default' : 'pointer' }}>
                    <div className="card-top">
                      <h3>{p.nama}</h3>
                    </div>
                    <div className="desc">{p.desc}</div>
                    <div className={`price ${p.harga ? '' : 'nego'}`}>{formatRp(p.harga)}</div>
                    {p.mained && <div className="badge-off">lagi off dulu~</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="charm-tag">makasii udah mampir</div>
          <div>© {new Date().getFullYear()} Izz Store — semua order diproses manual/otomatis lewat sistem di atas</div>
        </div>
      </footer>

      {active && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-head">
              <h3>{active.nama}</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-sub">{formatRp(active.harga)}</div>

            {err && <div className="alert alert-error">{err}</div>}

            {step === 'form' && (
              <>
                {active.id === 'ampremprivate' && (
                  <div className="field">
                    <label>Email kamu</label>
                    <input type="email" placeholder="nama@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                  </div>
                )}
                {active.tipe === 'panel' && (
                  <>
                    <div className="field">
                      <label>Username panel</label>
                      <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="username" />
                    </div>
                    <div className="field">
                      <label>Password panel</label>
                      <input type="text" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="password" />
                    </div>
                    <div className="field">
                      <label>Docker</label>
                      <select value={form.docker} onChange={e => setForm({ ...form, docker: e.target.value })}>
                        {PANEL_DOCKERS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </>
                )}
                {!active.harga && (
                  <div className="alert alert-info">Harga produk ini nego langsung sama owner ya, nanti diarahin ke WhatsApp.</div>
                )}
                <button className="btn btn-primary btn-block" disabled={busy} onClick={submitOrder}>
                  {busy && <span className="spin" />}
                  {active.harga ? (active.tipe === 'simple' ? 'Chat Owner buat Order' : 'Lanjut Bayar') : 'Chat Owner'}
                </button>
              </>
            )}

            {step === 'qr' && order && (
              <>
                <div className="order-code">Kode: {order.orderCode}</div>
                <div className="qr-box">
                  {order.qr && <img src={order.qr} alt="QRIS pembayaran" />}
                  <div className="qr-meta">Scan pakai e-wallet / m-banking apa aja</div>
                </div>
                <div className="alert alert-info">Halaman ini otomatis ngecek pembayaran tiap beberapa detik, tunggu aja di sini~</div>
              </>
            )}

            {step === 'link' && order && (
              <>
                <div className="alert alert-success">Pembayaran diterima! Sekarang kirim link verifikasi yang kamu dapet ya.</div>
                <div className="field">
                  <label>Link verifikasi</label>
                  <input value={linkInput} onChange={e => setLinkInput(e.target.value)} placeholder="https://..." />
                </div>
                <button className="btn btn-primary btn-block" disabled={busy} onClick={submitLink}>
                  {busy && <span className="spin" />}
                  Verifikasi Sekarang
                </button>
              </>
            )}

            {step === 'done' && (
              <div className="alert alert-success">
                {order?.waLink ? 'Chat udah kebuka di tab baru. Tinggal tunggu owner bales ya~' : 'Order kamu udah selesai diproses. Makasii udah order!'}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import Head from 'next/head';
import { useEffect, useState } from 'react';

function formatRp(n) {
  if (n === null || n === undefined) return 'Nego';
  return 'Rp' + Number(n).toLocaleString('id-ID');
}
function formatWaktu(ts) {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function Admin() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [orders, setOrders] = useState([]);
  const [produk, setProduk] = useState([]);
  const [mained, setMained] = useState([]);
  const [dashBusy, setDashBusy] = useState(false);

  useEffect(() => {
    fetch('/api/admin/me').then(r => r.json()).then(res => {
      setIsAdmin(!!res.isAdmin);
      setChecking(false);
      if (res.isAdmin) loadDashboard();
    });
  }, []);

  async function loadDashboard() {
    setDashBusy(true);
    try {
      const [ordersRes, produkRes, mainRes] = await Promise.all([
        fetch('/api/admin/orders').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/admin/main-produk').then(r => r.json()),
      ]);
      setOrders(ordersRes.data || []);
      setProduk(produkRes.data || []);
      setMained(mainRes.data || []);
    } finally {
      setDashBusy(false);
    }
  }

  async function login(e) {
    e.preventDefault();
    setLoginErr('');
    setLoginBusy(true);
    try {
      const r = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const res = await r.json();
      if (!res.success) throw new Error(res.message);
      setIsAdmin(true);
      loadDashboard();
    } catch (e) {
      setLoginErr(e.message || 'Gagal login');
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setIsAdmin(false);
    setEmail('');
    setPassword('');
  }

  async function toggleMain(produkId, isMained) {
    setMained(prev => isMained ? prev.filter(id => id !== produkId) : [...prev, produkId]);
    await fetch('/api/admin/main-produk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ produkId, action: isMained ? 'unmain' : 'main' }),
    });
  }

  if (checking) return null;

  if (!isAdmin) {
    return (
      <>
        <Head><title>Admin Login — Izz Store</title></Head>
        <div className="bg-blobs"><div className="blob blob-1" /><div className="blob blob-2" /><div className="blob blob-3" /></div>
        <div className="admin-login-wrap">
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-head"><h3>Admin Login</h3></div>
            <div className="modal-sub">Masuk buat kelola riwayat order & produk</div>
            {loginErr && <div className="alert alert-error">{loginErr}</div>}
            <form onSubmit={login}>
              <div className="field">
                <label>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <button className="btn btn-primary btn-block" disabled={loginBusy}>
                {loginBusy && <span className="spin" />}
                Masuk
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head><title>Admin Dashboard — Izz Store</title></Head>
      <div className="bg-blobs"><div className="blob blob-1" /><div className="blob blob-2" /><div className="blob blob-3" /></div>
      <div className="admin-wrap">
        <div className="container">
          <div className="admin-head">
            <h1>Dashboard Admin</h1>
            <button className="btn btn-ghost" onClick={logout}>Logout</button>
          </div>

          <div className="admin-card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Status Produk</h3>
            <p className="modal-sub" style={{ marginBottom: 12 }}>Matiin produk sementara kalau lagi gak available</p>
            {produk.map(p => {
              const isMained = mained.includes(p.id);
              return (
                <div className="produk-row" key={p.id}>
                  <div>
                    <strong>{p.nama}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{formatRp(p.harga)}</div>
                  </div>
                  <button
                    className={`toggle-btn ${isMained ? 'is-off' : 'is-on'}`}
                    onClick={() => toggleMain(p.id, isMained)}
                  >
                    {isMained ? 'Off — aktifin' : 'Aktif — matiin'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="admin-card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Riwayat Order {dashBusy && <span className="spin" style={{ borderTopColor: 'var(--primary-dark)', borderColor: 'rgba(155,111,224,0.3)' }} />}</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Status</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr><td colSpan={5} style={{ color: 'var(--muted)' }}>Belum ada riwayat order</td></tr>
                  )}
                  {orders.map((o, i) => (
                    <tr key={i}>
                      <td>{o.orderCode}</td>
                      <td>{o.produk}</td>
                      <td>{formatRp(o.harga)}</td>
                      <td><span className={`status-pill status-${o.status}`}>{o.status}</span></td>
                      <td>{formatWaktu(o.waktu)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

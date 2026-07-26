# Izz Store

Website store buat script bot WA, AM Premium, dan panel hosting. Next.js, siap deploy ke Vercel.

## Cara deploy

1. **Push ke GitHub**
   - `.env.local` udah di-gitignore, JADI GAK IKUT KE-PUSH. Aman.
   - `git init && git add . && git commit -m "init" && git push`

2. **Import ke Vercel**
   - New Project → pilih repo ini.

3. **Tambahin Environment Variables** (Project Settings → Environment Variables), isi persis kayak isi `.env.local`:
   - `PAYMENT_API_KEY`, `PAYMENT_BASE_URL`
   - `AM_API_KEY`, `AM_BASE_URL`
   - `PANEL_API_KEY`, `PANEL_CREATE_URL`
   - `OWNER_WA_NUMBER`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`

4. **Aktifin Vercel KV**
   - Storage tab → Create Database → KV.
   - Connect ke project ini → Vercel otomatis isiin `KV_REST_API_URL` & `KV_REST_API_TOKEN`.

5. Deploy. Selesai.

## Halaman

- `/` — katalog produk, single page.
- `/admin` — login admin (email+password dari env var), lihat riwayat order & on/off-in produk.

## Catatan keamanan

- Ganti `ADMIN_PASSWORD` & `ADMIN_SESSION_SECRET` kapan pun kalau perlu, tinggal update env var di Vercel lalu redeploy.
- Jangan pernah commit `.env` / `.env.local` ke repo publik.

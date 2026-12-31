# Deploy Website Desa Pagerkidul (Arsitektur Nol Rupiah — Rp 0/bulan)

Website Desa Pagerkidul berjalan penuh (**halaman publik + panel admin `/admin.html` + database + upload file/foto**) tanpa biaya hosting menggunakan kombinasi **Cloudflare Pages (Free)** + **Supabase (Free)** + **GitHub Actions Keep-Alive (Free)**.

---

## 1. Hosting Frontend & Panel Admin — Cloudflare Pages (Rp 0)

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `bash deploy.sh` |
| Build output directory | `dist` |
| Root directory | *(kosongkan)* |

`deploy.sh` menyalin seluruh halaman publik, `admin.html` (login aman via Supabase Auth), `robots.txt`, `sitemap.xml`, dan `assets/` ke `dist/`.

---

## 2. Database, Auth & Storage — Supabase (Rp 0)

- Project: **`desa-pagerkidul`** (`ebxyzyneecndgmnuzxap`, region `ap-southeast-1`)
- Fitur aktif: Database PostgreSQL (9+ tabel dengan RLS), Supabase Auth (`admin@pagerkidul.id`), dan Storage bucket publik (`desa-images` & `desa-dokumen`).
- **Anti Auto-Pause (Gratis):** Workflow `.github/workflows/supabase-keepalive.yml` otomatis melakukan ping ringan setiap 4 hari sekali agar Supabase Free Tier tidak masuk mode *paused* (batas inaktif 7 hari).

---

## 3. Menghubungkan Domain Resmi `pagerkidul-pacitan.desa.id`

1. **Di Cloudflare Pages:**
   - Buka Cloudflare Dashboard → **Workers & Pages** → pilih project `pagerkidul-old` → tab **Custom domains** → **Set up a custom domain**.
   - Masukkan `pagerkidul-pacitan.desa.id` (dan opsional `www.pagerkidul-pacitan.desa.id`).
2. **Di Panel DNS Domain `.desa.id` (`domain.go.id` / PANDI atau Cloudflare DNS):**
   - **Cara A (Direkomendasikan — SSL HTTPS otomatis & tercepat):** Tambahkan `pagerkidul-pacitan.desa.id` ke Cloudflare DNS (Free), lalu ganti 2 **Nameserver (NS)** di panel `domain.go.id` ke NS milik Cloudflare (mis. `*.ns.cloudflare.com`). Setelah aktif, Cloudflare Pages otomatis menambahkan CNAME & menerbitkan sertifikat **HTTPS/SSL gratis**.
   - **Cara B (Tanpa pindah Nameserver):** Di DNS manager `domain.go.id`, tambahkan record `CNAME` untuk `@` (atau `www`) mengarah ke `<nama-project>.pages.dev` sesuai instruksi Cloudflare Pages.
3. **Update Redirect URL di Supabase Auth:**
   - Di Supabase Dashboard → **Authentication → URL Configuration**, set **Site URL** ke `https://pagerkidul-pacitan.desa.id` agar link reset password/auth mengarah ke domain resmi desa.

---

## 4. Opsi Backend Laravel (`backend/`) — Opsional

Folder `backend/` (Laravel 12 + Filament 5) bersifat **opsional** apabila suatu saat desa membutuhkan server PHP/VPS tersendiri (misalnya untuk cetak surat PDF otomatis/OpenSID). Tanpa `backend/`, seluruh fitur website saat ini tetap berjalan 100% penuh di Cloudflare Pages + Supabase dengan biaya Rp 0.

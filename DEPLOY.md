# Deploy Website Desa Pagerkidul

## 1. Frontend Statis — Cloudflare Pages

Website statis Desa Pagerkidul di-deploy otomatis dari branch `main` via Cloudflare Pages.
Folder `backend/` (Laravel) tidak ikut ter-deploy di Cloudflare Pages karena layanan ini khusus file statis.

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `bash deploy.sh` |
| Build output directory | `dist` |
| Root directory | *(kosongkan)* |

`deploy.sh` menyalin seluruh halaman publik (`index.html`, `profil.html`, `perangkat.html`, `potensi.html`, `statistik.html`, `wilayah.html`, `umkm.html`, `layanan.html`, `berita.html`, `sejarah.html`, `404.html`) beserta `assets/` (tanpa file demo admin) ke `dist/`.

## 2. Backend Dinamis — Laravel 12 + Filament 5 + Supabase (PostgreSQL)

Untuk fitur dinamis penuh (panel admin `/admin`, manajemen Berita/UMKM/Dusun/Statistik/APBDes, dan penyimpanan Pengaduan warga), jalankan folder `backend/` pada hosting PHP 8.2+ (VPS Ubuntu, cPanel PHP 8.2+, atau PaaS) dengan database PostgreSQL/Supabase. Lihat [backend/README.md](backend/README.md) untuk panduan instalasi backend.

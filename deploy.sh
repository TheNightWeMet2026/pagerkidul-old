#!/usr/bin/env bash
# Build script for Cloudflare Pages.
# Copies the public static site + live Supabase-authenticated admin.html + SEO files into dist/.
set -euo pipefail

cd "$(dirname "$0")"

rm -rf dist
mkdir -p dist

# Public pages + Supabase-authenticated Admin Panel + SEO files
cp index.html profil.html perangkat.html potensi.html statistik.html wilayah.html umkm.html layanan.html berita.html sejarah.html admin.html 404.html robots.txt sitemap.xml dist/

# Static assets (css, js, images)
cp -r assets dist/assets

echo "Deploy build ready in dist/:"
find dist -type f | sort

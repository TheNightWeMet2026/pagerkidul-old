// =====================================================
// DESA PAGERKIDUL — LIVE SUPABASE CLIENT INTEGRATION
// Uses Supabase Publishable Key (safe for browser + RLS)
// =====================================================

(function () {
    const SUPABASE_URL = "https://ebxyzyneecndgmnuzxap.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Mz1OyvskAkD4y3Lr-GOQsg_kWvRIrbm";

    const headers = {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
    };

    function escapeHtml(str) {
        return String(str ?? "").replace(/[&<>"']/g, s => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[s]));
    }

    async function sbSelect(table, query = "") {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
            method: "GET",
            headers,
        });
        if (!res.ok) throw new Error(`Supabase GET ${table} failed (${res.status})`);
        return res.json();
    }

    async function sbInsert(table, payload) {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
            method: "POST",
            headers: {
                ...headers,
                Prefer: "return=minimal",
            },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const errText = await res.text().catch(() => "");
            throw new Error(`Supabase POST ${table} failed (${res.status}): ${errText}`);
        }
        return true;
    }

    // -------------------------------------------------
    // 1. LIVE PENGADUAN SUBMIT HOOK (layanan.html)
    // -------------------------------------------------
    window.submitComplaintToBackend = async function (entry) {
        await sbInsert("pengaduan", {
            kode_tiket: entry.code,
            nama: entry.name,
            dusun: entry.dusun,
            kategori: entry.category,
            judul: entry.subject,
            isi: entry.message,
            kontak: entry.phone || null,
            status: "baru",
        });
        return { synced: true };
    };

    // -------------------------------------------------
    // 2. LIVE WILAYAH PER DUSUN (wilayah.html)
    // -------------------------------------------------
    async function hydrateWilayah() {
        const grid = document.querySelector("#dusun .row.g-4");
        if (!grid) return;

        const rows = await sbSelect("wilayah_dusun", "select=*&order=urutan.asc");
        if (!Array.isArray(rows) || !rows.length) return;

        const slugMap = (nama) =>
            "dusun-" + String(nama).toLowerCase().replace(/^dusun\s+/, "").replace(/[^a-z0-9]+/g, "-");

        grid.innerHTML = rows.map((d, idx) => {
            const hasFullData = Boolean(d.luas_wilayah || d.jumlah_rt_rw || d.jumlah_penduduk_kk);
            const statusHtml = hasFullData
                ? '<span class="dusun-code"><i class="bi bi-check-circle-fill me-1"></i>Data terverifikasi</span>'
                : '<span class="dusun-status"><i class="bi bi-clock-history"></i> Data menyusul</span>';
            return `
                <div class="col-lg-6" id="${escapeHtml(slugMap(d.nama))}">
                    <div class="dusun-card">
                        <div class="dusun-card-header">
                            <div>
                                <span class="dusun-code">${escapeHtml(d.kode || `Dusun 0${idx + 1}`)}</span>
                                <h3>${escapeHtml(d.nama)}</h3>
                            </div>
                            ${statusHtml}
                        </div>
                        <div class="dusun-head-info">
                            <img src="${escapeHtml(d.foto_kepala_dusun || 'assets/images/staff-placeholder.svg')}" alt="${escapeHtml(d.kepala_dusun)}, Kepala ${escapeHtml(d.nama)}">
                            <div>
                                <small>Kepala Dusun</small>
                                <strong>${escapeHtml(d.kepala_dusun)}</strong>
                            </div>
                        </div>
                        <div class="dusun-metrics">
                            <div class="dusun-metric">
                                <small>Luas Wilayah</small>
                                <span>${escapeHtml(d.luas_wilayah || "Menyusul")}</span>
                            </div>
                            <div class="dusun-metric">
                                <small>Jumlah RT / RW</small>
                                <span>${escapeHtml(d.jumlah_rt_rw || "Menyusul")}</span>
                            </div>
                            <div class="dusun-metric">
                                <small>Penduduk / KK</small>
                                <span>${escapeHtml(d.jumlah_penduduk_kk || "Menyusul")}</span>
                            </div>
                        </div>
                        <p class="dusun-desc">${escapeHtml(d.deskripsi || "Profil wilayah sedang dihimpun oleh Pemerintah Desa.")}</p>
                    </div>
                </div>
            `;
        }).join("");
    }

    // -------------------------------------------------
    // 3. LIVE BERITA & PENGUMUMAN (berita.html)
    // -------------------------------------------------
    async function hydrateBerita() {
        const beritaSection = document.getElementById("berita");
        if (!beritaSection) return;
        const grid = beritaSection.querySelector(".row.g-4");
        if (!grid) return;

        const rows = await sbSelect("berita", "select=*&published=eq.true&order=created_at.desc");
        if (!Array.isArray(rows) || !rows.length) return;

        const labelCat = (c) => {
            const k = String(c || "pengumuman").toLowerCase();
            if (k === "layanan") return "Layanan";
            if (k === "kegiatan") return "Kegiatan";
            return "Pengumuman";
        };

        // Ensure dynamic modal exists
        let modalEl = document.getElementById("dynamicNewsModal");
        if (!modalEl) {
            modalEl = document.createElement("div");
            modalEl.className = "modal fade";
            modalEl.id = "dynamicNewsModal";
            modalEl.tabIndex = -1;
            modalEl.setAttribute("aria-hidden", "true");
            modalEl.innerHTML = `
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content rounded-4 border-0 shadow">
                        <div class="modal-header border-0 pb-0">
                            <h5 class="modal-title fw-bold" id="dynamicNewsTitle"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
                        </div>
                        <div class="modal-body">
                            <p class="text-secondary small mb-3" id="dynamicNewsMeta"></p>
                            <div id="dynamicNewsBody" style="white-space: pre-line; line-height: 1.8;"></div>
                        </div>
                        <div class="modal-footer border-0 pt-0">
                            <button type="button" class="btn btn-success btn-sm px-4" data-bs-dismiss="modal">Tutup</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modalEl);
        }

        grid.innerHTML = rows.map((b, i) => {
            const cat = String(b.kategori || "pengumuman").toLowerCase();
            const dateStr = b.created_at
                ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                : "Terbaru";
            const summary = b.ringkasan || (b.isi ? b.isi.slice(0, 175) + (b.isi.length > 175 ? "…" : "") : "");
            return `
                <div class="col-md-6" data-filter-item data-category="${escapeHtml(cat)}">
                    <article class="news-card">
                        <img src="${escapeHtml(b.foto_url || 'assets/images/desa.jpg')}" alt="${escapeHtml(b.judul)}" class="news-card-img">
                        <div class="news-card-body">
                            <div class="news-meta">
                                <span class="badge-category mb-0">${escapeHtml(labelCat(cat))}</span>
                                <span><i class="bi bi-calendar3 me-1"></i>${escapeHtml(dateStr)}</span>
                            </div>
                            <h3>${escapeHtml(b.judul)}</h3>
                            <p>${escapeHtml(summary)}</p>
                            <button type="button" class="btn btn-outline-success btn-sm align-self-start mt-auto px-3" data-open-news="${i}">
                                Baca Selengkapnya <i class="bi bi-arrow-right ms-1"></i>
                            </button>
                        </div>
                    </article>
                </div>
            `;
        }).join("");

        grid.querySelectorAll("[data-open-news]").forEach(btn => {
            btn.addEventListener("click", () => {
                const b = rows[Number(btn.getAttribute("data-open-news"))];
                if (!b) return;
                document.getElementById("dynamicNewsTitle").textContent = b.judul;
                const dateStr = b.created_at
                    ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                    : "";
                document.getElementById("dynamicNewsMeta").textContent = `${dateStr} · Pemerintah Desa Pagerkidul`;
                document.getElementById("dynamicNewsBody").textContent = b.isi || b.ringkasan || "";
                if (typeof bootstrap !== "undefined") {
                    bootstrap.Modal.getOrCreateInstance(modalEl).show();
                }
            });
        });

        // Re-trigger active filter if user typed/clicked
        const searchInput = beritaSection.querySelector("[data-filter-search]");
        if (searchInput) searchInput.dispatchEvent(new Event("input"));
    }

    // -------------------------------------------------
    // 4. LIVE UMKM KATALOG (umkm.html)
    // -------------------------------------------------
    async function hydrateUmkm() {
        const timeline = document.querySelector("#umkm .umkm-timeline");
        if (!timeline) return;

        const rows = await sbSelect("umkm", "select=*&order=id.asc");
        if (!Array.isArray(rows) || !rows.length) return;

        timeline.innerHTML = rows.map((u, idx) => {
            const cat = u.kategori || "Umum";
            const produk = u.nama_produk || u.nama_usaha;
            const kontakClean = String(u.kontak || "").replace(/[^0-9]/g, "");
            const hasRealWa = kontakClean.length >= 10 && !/^08x+/i.test(u.kontak || "");
            const waUrl = hasRealWa
                ? `https://wa.me/${kontakClean.startsWith("0") ? "62" + kontakClean.slice(1) : kontakClean}?text=${encodeURIComponent("Halo, saya tertarik dengan produk " + produk + " dari Desa Pagerkidul.")}`
                : null;

            return `
                <div class="umkm-item" data-filter-item data-category="${escapeHtml(cat.toLowerCase())}">
                    <div class="timeline-dot">${idx + 1}</div>
                    <div class="row align-items-center gy-4">
                        <div class="col-lg-4">
                            <img src="${escapeHtml(u.foto_url || 'assets/images/desa.jpg')}" class="umkm-photo" alt="${escapeHtml(produk)}">
                        </div>
                        <div class="col-lg-5">
                            <span class="badge-category">${escapeHtml(cat)}</span>
                            <h3>${escapeHtml(produk)}</h3>
                            <div class="umkm-meta">
                                <span><i class="bi bi-person-fill"></i>${escapeHtml(u.nama_usaha || "-")}</span>
                                <span><i class="bi bi-geo-alt-fill"></i>${escapeHtml(u.dusun || "Desa Pagerkidul")}</span>
                            </div>
                            <p>${escapeHtml(u.deskripsi || "")}</p>
                        </div>
                        <div class="col-lg-3">
                            <div class="owner-card">
                                <div>
                                    <small>Pemilik</small>
                                    <h6>${escapeHtml(u.pemilik || "-")}</h6>
                                </div>
                                <div>
                                    <small>Produksi</small>
                                    <h6>${escapeHtml(u.jenis_produksi || "UMKM Lokal")}</h6>
                                </div>
                                <div>
                                    <small>Kontak</small>
                                    ${waUrl
                                        ? `<a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" class="btn btn-success btn-sm mt-1 w-100"><i class="bi bi-whatsapp me-1"></i>Hubungi WA</a>`
                                        : `<h6>${escapeHtml(u.kontak || "Hubungi Kantor Desa")}</h6>`
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        const searchInput = document.querySelector("#umkm [data-filter-search]");
        if (searchInput) searchInput.dispatchEvent(new Event("input"));
    }

    // Run non-blocking hydration on DOMContentLoaded
    document.addEventListener("DOMContentLoaded", () => {
        hydrateWilayah().catch(() => {});
        hydrateBerita().catch(() => {});
        hydrateUmkm().catch(() => {});
    });
})();

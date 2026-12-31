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
    // 3. LIVE BERITA & PENGUMUMAN + SERVER-SIDE SEARCH (berita.html)
    // -------------------------------------------------
    function initBeritaSearch() {
        const app = document.getElementById("beritaApp");
        if (!app) return;

        const form = document.getElementById("newsSearchForm");
        const input = document.getElementById("newsSearchInput");
        const clearBtn = document.getElementById("newsSearchClear");
        const sortSelect = document.getElementById("newsSortSelect");
        const catBtns = Array.from(app.querySelectorAll("[data-news-cat]"));
        const grid = document.getElementById("newsGrid");
        const summaryEl = document.getElementById("newsResultSummary");
        const syncBadge = document.getElementById("newsSyncBadge");
        const emptyState = document.getElementById("newsEmptyState");
        const emptyMsg = document.getElementById("newsEmptyMessage");
        const resetBtn = document.getElementById("newsResetBtn");

        let activeCat = "all";
        let activeSort = "desc";
        let debounceTimer = null;
        let activeRequestId = 0;

        const labelCat = (c) => {
            const k = String(c || "pengumuman").toLowerCase();
            if (k === "layanan") return "Layanan";
            if (k === "kegiatan") return "Kegiatan";
            return "Pengumuman";
        };

        function highlightText(text, query) {
            const safe = escapeHtml(text);
            const cleanQ = query.trim();
            if (!cleanQ) return safe;
            const escapedQ = cleanQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            return safe.replace(new RegExp(`(${escapedQ})`, "gi"), '<mark class="search-highlight">$1</mark>');
        }

        function setSyncState(mode, text) {
            if (!syncBadge) return;
            syncBadge.className = "db-sync-pill" + (mode === "loading" ? " is-loading" : mode === "offline" ? " is-offline" : "");
            syncBadge.innerHTML = `<span class="db-sync-dot"></span>${escapeHtml(text)}`;
        }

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

        function renderRows(rows, query) {
            if (!rows.length) {
                grid.innerHTML = "";
                emptyState?.classList.remove("d-none");
                if (emptyMsg) {
                    emptyMsg.textContent = query
                        ? `Tidak ada berita yang cocok dengan kata kunci "${query}".`
                        : "Belum ada berita pada kategori ini.";
                }
                if (summaryEl) summaryEl.textContent = "Menampilkan 0 berita & pengumuman";
                return;
            }

            emptyState?.classList.add("d-none");
            if (summaryEl) {
                const suffix = query ? ` untuk "${query}"` : "";
                summaryEl.textContent = `Menampilkan ${rows.length} berita & pengumuman${suffix}`;
            }

            grid.innerHTML = rows.map((b, i) => {
                const cat = String(b.kategori || "pengumuman").toLowerCase();
                const dateStr = b.created_at
                    ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
                    : "Terbaru";
                const rawSummary = b.ringkasan || (b.isi ? b.isi.slice(0, 175) + (b.isi.length > 175 ? "…" : "") : "");
                return `
                    <div class="col-md-6">
                        <article class="news-card">
                            <img src="${escapeHtml(b.foto_url || 'assets/images/desa.jpg')}" alt="${escapeHtml(b.judul)}" class="news-card-img">
                            <div class="news-card-body">
                                <div class="news-meta">
                                    <span class="badge-category mb-0">${escapeHtml(labelCat(cat))}</span>
                                    <span><i class="bi bi-calendar3 me-1"></i>${escapeHtml(dateStr)}</span>
                                </div>
                                <h3>${highlightText(b.judul, query)}</h3>
                                <p>${highlightText(rawSummary, query)}</p>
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
                    document.getElementById("dynamicNewsMeta").textContent = `${dateStr} · ${labelCat(b.kategori)} · Pemerintah Desa Pagerkidul`;
                    document.getElementById("dynamicNewsBody").textContent = b.isi || b.ringkasan || "";
                    if (typeof bootstrap !== "undefined") {
                        bootstrap.Modal.getOrCreateInstance(modalEl).show();
                    }
                });
            });
        }

        function filterFallbackDom(query) {
            const items = Array.from(grid.querySelectorAll("[data-news-fallback]"));
            if (!items.length) return;
            const q = query.trim().toLowerCase();
            let visible = 0;
            items.forEach(item => {
                const cat = (item.getAttribute("data-category") || "").toLowerCase();
                const matchCat = activeCat === "all" || cat === activeCat;
                const matchQ = !q || item.textContent.toLowerCase().includes(q);
                const show = matchCat && matchQ;
                item.classList.toggle("d-none", !show);
                if (show) visible++;
            });
            emptyState?.classList.toggle("d-none", visible > 0);
            if (summaryEl) summaryEl.textContent = `Menampilkan ${visible} berita & pengumuman (mode lokal)`;
        }

        async function querySupabase() {
            const reqId = ++activeRequestId;
            const rawQ = (input?.value || "").trim();
            clearBtn?.classList.toggle("d-none", !rawQ);

            setSyncState("loading", rawQ ? "Menelusuri database..." : "Menyinkronkan database...");

            try {
                const params = new URLSearchParams();
                params.set("select", "*");
                params.set("published", "eq.true");
                params.set("order", `created_at.${activeSort}`);

                if (activeCat !== "all") {
                    params.set("kategori", `eq.${activeCat}`);
                }

                if (rawQ) {
                    // Sanitize characters reserved by PostgREST logic expressions
                    const safeQ = rawQ.replace(/[,()*]/g, " ").trim();
                    if (safeQ) {
                        params.set("or", `(judul.ilike.*${safeQ}*,ringkasan.ilike.*${safeQ}*,isi.ilike.*${safeQ}*)`);
                    }
                }

                const rows = await sbSelect("berita", params.toString());
                if (reqId !== activeRequestId) return;
                renderRows(Array.isArray(rows) ? rows : [], rawQ);
                setSyncState("live", "Tersinkron Database Supabase");
            } catch (_) {
                if (reqId !== activeRequestId) return;
                filterFallbackDom(rawQ);
                setSyncState("offline", "Mode Offline (Data Lokal)");
            }
        }

        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            clearTimeout(debounceTimer);
            querySupabase();
        });

        input?.addEventListener("input", () => {
            clearBtn?.classList.toggle("d-none", !input.value.trim());
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(querySupabase, 300);
        });

        input?.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && input.value) {
                input.value = "";
                querySupabase();
            }
        });

        clearBtn?.addEventListener("click", () => {
            if (input) {
                input.value = "";
                input.focus();
            }
            querySupabase();
        });

        catBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                catBtns.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                activeCat = (btn.getAttribute("data-news-cat") || "all").toLowerCase();
                querySupabase();
            });
        });

        sortSelect?.addEventListener("change", () => {
            activeSort = sortSelect.value === "asc" ? "asc" : "desc";
            querySupabase();
        });

        resetBtn?.addEventListener("click", () => {
            if (input) input.value = "";
            activeCat = "all";
            activeSort = "desc";
            if (sortSelect) sortSelect.value = "desc";
            catBtns.forEach(b => b.classList.toggle("active", b.getAttribute("data-news-cat") === "all"));
            querySupabase();
        });

        querySupabase();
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
        initBeritaSearch();
        hydrateUmkm().catch(() => {});
    });
})();

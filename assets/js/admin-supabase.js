// =====================================================
// PANEL ADMIN DESA PAGERKIDUL — SUPABASE AUTH + CRUD + STORAGE
// =====================================================

(function () {
    const SUPABASE_URL = "https://ebxyzyneecndgmnuzxap.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Mz1OyvskAkD4y3Lr-GOQsg_kWvRIrbm";

    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

    const state = {
        pengaduan: [],
        berita: [],
        dokumen: [],
        wilayah: [],
        umkm: [],
        perangkat: [],
        profil: null,
        statistik: [],
        potensi: [],
    };

    const $ = (id) => document.getElementById(id);

    function esc(str) {
        return String(str ?? "").replace(/[&<>"']/g, s => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[s]));
    }

    function fmtDate(iso) {
        if (!iso) return "-";
        return new Date(iso).toLocaleDateString("id-ID", {
            day: "2-digit", month: "short", year: "numeric"
        });
    }

    function fmtBytes(bytes) {
        if (!bytes) return "-";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / 1048576).toFixed(2) + " MB";
    }

    function toast(msg, type = "success") {
        const wrap = $("toastWrap");
        if (!wrap) return;
        const el = document.createElement("div");
        el.className = `adm-toast ${type}`;
        const icon = type === "error" ? "bi-exclamation-triangle-fill" : type === "info" ? "bi-info-circle-fill" : "bi-check-circle-fill";
        el.innerHTML = `<i class="bi ${icon}"></i><span>${esc(msg)}</span>`;
        wrap.appendChild(el);
        setTimeout(() => el.remove(), 4000);
    }

    async function uploadToBucket(bucket, file, folder = "uploads") {
        if (!file) return null;
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
        const path = `${folder}/${Date.now()}-${safeName}`;
        const { error } = await sb.storage.from(bucket).upload(path, file, {
            cacheControl: "3600",
            upsert: true,
        });
        if (error) throw new Error(`Gagal upload file: ${error.message}`);
        const { data } = sb.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
    }

    // -------------------------------------------------
    // AUTH FLOW
    // -------------------------------------------------
    async function checkSession() {
        const { data: { session } } = await sb.auth.getSession();
        if (session?.user) {
            showApp(session.user);
        } else {
            showLogin();
        }
    }

    function showLogin() {
        $("loginScreen").classList.remove("d-none");
        $("adminApp").classList.add("d-none");
    }

    function showApp(user) {
        $("loginScreen").classList.add("d-none");
        $("adminApp").classList.remove("d-none");
        $("adminUserEmail").textContent = user.email || "Admin Desa";
        loadAllData();
    }

    $("togglePwdBtn")?.addEventListener("click", () => {
        const inp = $("loginPassword");
        const isPwd = inp.type === "password";
        inp.type = isPwd ? "text" : "password";
        $("togglePwdBtn").innerHTML = `<i class="bi ${isPwd ? "bi-eye-slash" : "bi-eye"}"></i>`;
    });

    $("adminLoginForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = $("loginEmail").value.trim();
        const password = $("loginPassword").value;
        const errEl = $("loginError");
        const btn = $("loginSubmitBtn");

        errEl.classList.add("d-none");
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memverifikasi...';

        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i>Masuk ke Panel Admin';

        if (error) {
            errEl.textContent = "Email atau kata sandi salah. Pastikan akun terdaftar di Supabase Auth.";
            errEl.classList.remove("d-none");
            return;
        }
        toast("Berhasil masuk ke Panel Admin Desa Pagerkidul.");
        showApp(data.user);
    });

    $("logoutBtn")?.addEventListener("click", async () => {
        await sb.auth.signOut();
        toast("Anda telah keluar dari Panel Admin.", "info");
        showLogin();
    });

    // -------------------------------------------------
    // TAB NAVIGATION & MOBILE SIDEBAR
    // -------------------------------------------------
    const tabTitles = {
        dashboard: "Ringkasan",
        pengaduan: "Pengaduan Warga",
        berita: "Berita & Pengumuman",
        dokumen: "File & Dokumen Desa",
        wilayah: "Wilayah 5 Dusun",
        umkm: "UMKM Desa",
        perangkat: "Perangkat Desa",
        profil: "Profil & Sejarah Desa",
        statistik: "Statistik & Potensi Desa",
    };

    function switchTab(tab) {
        document.querySelectorAll(".admin-tab").forEach(s => s.classList.add("d-none"));
        const target = $(`tab-${tab}`);
        if (target) target.classList.remove("d-none");

        document.querySelectorAll(".admin-nav-btn").forEach(b => {
            b.classList.toggle("active", b.dataset.tab === tab);
        });
        $("topbarTitle").textContent = tabTitles[tab] || "Panel Admin";
        closeSidebar();
    }

    function closeSidebar() {
        $("adminSidebar")?.classList.remove("open");
        $("sidebarBackdrop")?.classList.remove("open");
    }

    $("mobileMenuBtn")?.addEventListener("click", () => {
        $("adminSidebar")?.classList.toggle("open");
        $("sidebarBackdrop")?.classList.toggle("open");
    });
    $("sidebarBackdrop")?.addEventListener("click", closeSidebar);

    document.querySelectorAll(".admin-nav-btn").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll("[data-jump-tab]").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
    });
    $("refreshAllBtn")?.addEventListener("click", () => {
        loadAllData();
        toast("Data dimuat ulang dari Supabase.", "info");
    });

    // -------------------------------------------------
    // LOAD ALL DATA
    // -------------------------------------------------
    async function loadAllData() {
        try {
            const [peng, ber, dok, wil, umk, per, prof, stat, pot] = await Promise.all([
                sb.from("pengaduan").select("*").order("created_at", { ascending: false }),
                sb.from("berita").select("*").order("created_at", { ascending: false }),
                sb.from("dokumen_desa").select("*").order("created_at", { ascending: false }),
                sb.from("wilayah_dusun").select("*").order("urutan", { ascending: true }),
                sb.from("umkm").select("*").order("id", { ascending: true }),
                sb.from("perangkat_desa").select("*").order("urutan", { ascending: true }),
                sb.from("profil_desa").select("*").eq("id", 1).maybeSingle(),
                sb.from("statistik").select("*").order("kategori").order("id"),
                sb.from("potensi").select("*").order("id", { ascending: true }),
            ]);

            state.pengaduan = peng.data || [];
            state.berita = ber.data || [];
            state.dokumen = dok.data || [];
            state.wilayah = wil.data || [];
            state.umkm = umk.data || [];
            state.perangkat = per.data || [];
            state.profil = prof.data || null;
            state.statistik = stat.data || [];
            state.potensi = pot.data || [];

            renderDashboardCounts();
            renderPengaduan();
            renderBerita();
            renderDokumen();
            renderWilayah();
            renderUmkm();
            renderPerangkat();
            fillProfilForm();
            renderStatistik();
            renderPotensi();
        } catch (err) {
            toast("Gagal memuat data: " + err.message, "error");
        }
    }

    function renderDashboardCounts() {
        $("statPengaduan").textContent = state.pengaduan.length;
        $("statBerita").textContent = state.berita.length;
        $("statDokumen").textContent = state.dokumen.length;
        $("statDusun").textContent = state.wilayah.length;
        $("statUmkm").textContent = state.umkm.length;
        $("statPerangkat").textContent = state.perangkat.length;

        const baruCount = state.pengaduan.filter(p => (p.status || "baru") === "baru").length;
        const badge = $("navBadgePengaduan");
        badge.textContent = baruCount;
        badge.classList.toggle("d-none", baruCount === 0);
    }

    // -------------------------------------------------
    // 1. PENGADUAN WARGA
    // -------------------------------------------------
    function renderPengaduan() {
        const tbody = $("pengaduanTableBody");
        if (!state.pengaduan.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary py-4">Belum ada pengaduan warga yang masuk.</td></tr>';
            return;
        }
        tbody.innerHTML = state.pengaduan.map(p => `
            <tr>
                <td>
                    <span class="badge text-bg-success">${esc(p.kode_tiket || "#" + p.id)}</span>
                    <div class="small text-secondary mt-1">${fmtDate(p.created_at)}</div>
                </td>
                <td>
                    <strong>${esc(p.nama)}</strong>
                    <div class="small text-secondary">${esc(p.dusun || "-")} ${p.kontak ? "· " + esc(p.kontak) : ""}</div>
                </td>
                <td>
                    <span class="badge text-bg-light border text-dark mb-1">${esc(p.kategori || "Umum")}</span>
                    <div class="fw-semibold">${esc(p.judul || "Laporan Warga")}</div>
                    <div class="small text-secondary">${esc(p.isi)}</div>
                </td>
                <td style="min-width:135px;">
                    <select class="form-select form-select-sm" data-peng-status="${p.id}">
                        ${["baru", "diproses", "selesai", "ditolak"].map(st =>
                            `<option value="${st}" ${(p.status || "baru") === st ? "selected" : ""}>${st.toUpperCase()}</option>`
                        ).join("")}
                    </select>
                </td>
                <td class="text-end">
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-peng="${p.id}" title="Hapus">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-peng-status]").forEach(sel => {
            sel.addEventListener("change", async () => {
                const id = Number(sel.dataset.pengStatus);
                const { error } = await sb.from("pengaduan").update({ status: sel.value }).eq("id", id);
                if (error) return toast(error.message, "error");
                toast("Status pengaduan diperbarui.");
                loadAllData();
            });
        });

        tbody.querySelectorAll("[data-del-peng]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus pengaduan ini?")) return;
                const { error } = await sb.from("pengaduan").delete().eq("id", Number(btn.dataset.delPeng));
                if (error) return toast(error.message, "error");
                toast("Pengaduan dihapus.");
                loadAllData();
            });
        });
    }

    // -------------------------------------------------
    // 2. BERITA & PENGUMUMAN
    // -------------------------------------------------
    function resetBeritaForm() {
        $("beritaForm").reset();
        $("beritaId").value = "";
        $("beritaPublished").checked = true;
        $("beritaFormTitle").textContent = "Tambah Berita / Pengumuman";
    }
    $("beritaResetBtn")?.addEventListener("click", resetBeritaForm);

    function renderBerita() {
        const tbody = $("beritaTableBody");
        if (!state.berita.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-secondary py-4">Belum ada berita.</td></tr>';
            return;
        }
        tbody.innerHTML = state.berita.map(b => `
            <tr>
                <td><img src="${esc(b.foto_url || "assets/images/desa.jpg")}" class="adm-thumb" alt=""></td>
                <td>
                    <strong>${esc(b.judul)}</strong>
                    <div class="small text-secondary">${esc(b.kategori || "pengumuman")} · ${fmtDate(b.created_at)}</div>
                </td>
                <td>${b.published ? '<span class="badge text-bg-success">Terbit</span>' : '<span class="badge text-bg-secondary">Draft</span>'}</td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-outline-primary btn-sm me-1" data-edit-berita="${b.id}"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-berita="${b.id}"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-berita]").forEach(btn => {
            btn.addEventListener("click", () => {
                const b = state.berita.find(x => x.id === Number(btn.dataset.editBerita));
                if (!b) return;
                $("beritaId").value = b.id;
                $("beritaJudul").value = b.judul || "";
                $("beritaKategori").value = b.kategori || "pengumuman";
                $("beritaRingkasan").value = b.ringkasan || "";
                $("beritaIsi").value = b.isi || "";
                $("beritaFotoUrl").value = b.foto_url || "";
                $("beritaPublished").checked = Boolean(b.published);
                $("beritaFormTitle").textContent = "Edit Berita / Pengumuman";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll("[data-del-berita]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus berita ini?")) return;
                const { error } = await sb.from("berita").delete().eq("id", Number(btn.dataset.delBerita));
                if (error) return toast(error.message, "error");
                toast("Berita dihapus.");
                loadAllData();
            });
        });
    }

    $("beritaForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            let fotoUrl = $("beritaFotoUrl").value.trim() || "assets/images/desa.jpg";
            const file = $("beritaFotoFile").files[0];
            if (file) {
                toast("Mengunggah foto sampul...", "info");
                fotoUrl = await uploadToBucket("desa-images", file, "berita");
            }
            const payload = {
                judul: $("beritaJudul").value.trim(),
                kategori: $("beritaKategori").value,
                ringkasan: $("beritaRingkasan").value.trim() || null,
                isi: $("beritaIsi").value.trim(),
                foto_url: fotoUrl,
                published: $("beritaPublished").checked,
            };
            const id = $("beritaId").value;
            const res = id
                ? await sb.from("berita").update(payload).eq("id", Number(id))
                : await sb.from("berita").insert(payload);
            if (res.error) throw res.error;
            toast(id ? "Berita diperbarui!" : "Berita berhasil diterbitkan!");
            resetBeritaForm();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // -------------------------------------------------
    // 3. FILE & DOKUMEN DESA
    // -------------------------------------------------
    function renderDokumen() {
        const tbody = $("dokumenTableBody");
        if (!state.dokumen.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-secondary py-4">Belum ada file dokumen yang diunggah.</td></tr>';
            return;
        }
        tbody.innerHTML = state.dokumen.map(d => `
            <tr>
                <td>
                    <strong>${esc(d.judul)}</strong>
                    <div class="small text-secondary">${esc(d.file_name)} · ${fmtDate(d.created_at)}</div>
                </td>
                <td><span class="badge text-bg-light border text-dark">${esc(d.kategori)}</span></td>
                <td class="small">${fmtBytes(d.file_size)}</td>
                <td class="text-end text-nowrap">
                    <a href="${esc(d.file_url)}" target="_blank" rel="noopener" class="btn btn-outline-success btn-sm me-1" title="Buka / Unduh">
                        <i class="bi bi-download"></i>
                    </a>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-dok="${d.id}" title="Hapus">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-del-dok]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus dokumen ini dari daftar publik?")) return;
                const { error } = await sb.from("dokumen_desa").delete().eq("id", Number(btn.dataset.delDok));
                if (error) return toast(error.message, "error");
                toast("Dokumen dihapus.");
                loadAllData();
            });
        });
    }

    $("dokumenForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const file = $("dokFile").files[0];
        if (!file) return toast("Pilih file terlebih dahulu.", "error");
        if (file.size > 10 * 1024 * 1024) return toast("Ukuran file maksimal 10 MB.", "error");

        const btn = $("dokSubmitBtn");
        btn.disabled = true;
        try {
            toast("Mengunggah file ke Supabase Storage...", "info");
            const fileUrl = await uploadToBucket("desa-dokumen", file, "dokumen");
            const { error } = await sb.from("dokumen_desa").insert({
                judul: $("dokJudul").value.trim(),
                kategori: $("dokKategori").value,
                deskripsi: $("dokDeskripsi").value.trim() || null,
                file_url: fileUrl,
                file_name: file.name,
                file_size: file.size,
                mime_type: file.type || "application/octet-stream",
                published: true,
            });
            if (error) throw error;
            toast("File berhasil diunggah dan dipublikasikan!");
            $("dokumenForm").reset();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        } finally {
            btn.disabled = false;
        }
    });

    // -------------------------------------------------
    // 4. WILAYAH 5 DUSUN
    // -------------------------------------------------
    function resetDusunForm() {
        $("dusunForm").reset();
        $("dusunId").value = "";
        $("dusunFormTitle").textContent = "Edit Data Wilayah Dusun";
    }
    $("dusunResetBtn")?.addEventListener("click", resetDusunForm);

    function renderWilayah() {
        const tbody = $("dusunTableBody");
        tbody.innerHTML = state.wilayah.map(d => `
            <tr>
                <td>
                    <span class="badge text-bg-light border text-dark">${esc(d.kode)}</span>
                    <div class="fw-semibold">${esc(d.nama)}</div>
                </td>
                <td>${esc(d.kepala_dusun)}</td>
                <td class="small text-secondary">
                    Luas: ${esc(d.luas_wilayah || "Menyusul")}<br>
                    RT/RW: ${esc(d.jumlah_rt_rw || "Menyusul")} · Penduduk: ${esc(d.jumlah_penduduk_kk || "Menyusul")}
                </td>
                <td class="text-end">
                    <button type="button" class="btn btn-outline-primary btn-sm" data-edit-dusun="${d.id}">
                        <i class="bi bi-pencil me-1"></i>Edit
                    </button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-dusun]").forEach(btn => {
            btn.addEventListener("click", () => {
                const d = state.wilayah.find(x => x.id === Number(btn.dataset.editDusun));
                if (!d) return;
                $("dusunId").value = d.id;
                $("dusunKode").value = d.kode || "";
                $("dusunNama").value = d.nama || "";
                $("dusunKasun").value = d.kepala_dusun || "";
                $("dusunLuas").value = d.luas_wilayah || "";
                $("dusunRtRw").value = d.jumlah_rt_rw || "";
                $("dusunPenduduk").value = d.jumlah_penduduk_kk || "";
                $("dusunDeskripsi").value = d.deskripsi || "";
                $("dusunFotoUrl").value = d.foto_kepala_dusun || "";
                $("dusunFormTitle").textContent = `Edit ${d.nama}`;
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });
    }

    $("dusunForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            let fotoUrl = $("dusunFotoUrl").value.trim() || null;
            const file = $("dusunFotoFile").files[0];
            if (file) {
                toast("Mengunggah foto Kepala Dusun...", "info");
                fotoUrl = await uploadToBucket("desa-images", file, "dusun");
            }
            const payload = {
                kode: $("dusunKode").value.trim(),
                nama: $("dusunNama").value.trim(),
                kepala_dusun: $("dusunKasun").value.trim(),
                luas_wilayah: $("dusunLuas").value.trim() || null,
                jumlah_rt_rw: $("dusunRtRw").value.trim() || null,
                jumlah_penduduk_kk: $("dusunPenduduk").value.trim() || null,
                deskripsi: $("dusunDeskripsi").value.trim() || null,
                foto_kepala_dusun: fotoUrl,
                updated_at: new Date().toISOString(),
            };
            const id = $("dusunId").value;
            const res = id
                ? await sb.from("wilayah_dusun").update(payload).eq("id", Number(id))
                : await sb.from("wilayah_dusun").insert(payload);
            if (res.error) throw res.error;
            toast("Data wilayah dusun tersimpan!");
            resetDusunForm();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // -------------------------------------------------
    // 5. UMKM DESA
    // -------------------------------------------------
    function resetUmkmForm() {
        $("umkmForm").reset();
        $("umkmId").value = "";
        $("umkmFormTitle").textContent = "Tambah / Edit UMKM";
    }
    $("umkmResetBtn")?.addEventListener("click", resetUmkmForm);

    function renderUmkm() {
        const tbody = $("umkmTableBody");
        tbody.innerHTML = state.umkm.map(u => `
            <tr>
                <td><img src="${esc(u.foto_url || "assets/images/desa.jpg")}" class="adm-thumb" alt=""></td>
                <td>
                    <strong>${esc(u.nama_produk || u.nama_usaha)}</strong>
                    <div class="small text-secondary">${esc(u.nama_usaha)} · ${esc(u.pemilik || "-")}</div>
                </td>
                <td>
                    <span class="badge text-bg-light border text-dark">${esc(u.kategori || "Umum")}</span>
                    <div class="small text-secondary mt-1">${esc(u.kontak || "-")}</div>
                </td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-outline-primary btn-sm me-1" data-edit-umkm="${u.id}"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-umkm="${u.id}"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-umkm]").forEach(btn => {
            btn.addEventListener("click", () => {
                const u = state.umkm.find(x => x.id === Number(btn.dataset.editUmkm));
                if (!u) return;
                $("umkmId").value = u.id;
                $("umkmProduk").value = u.nama_produk || u.nama_usaha || "";
                $("umkmUsaha").value = u.nama_usaha || "";
                $("umkmKategori").value = u.kategori || "Makanan";
                $("umkmPemilik").value = u.pemilik || "";
                $("umkmDusun").value = u.dusun || "";
                $("umkmProduksi").value = u.jenis_produksi || "";
                $("umkmKontak").value = u.kontak || "";
                $("umkmDeskripsi").value = u.deskripsi || "";
                $("umkmFotoUrl").value = u.foto_url || "";
                $("umkmFormTitle").textContent = "Edit Produk UMKM";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll("[data-del-umkm]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus UMKM ini?")) return;
                const { error } = await sb.from("umkm").delete().eq("id", Number(btn.dataset.delUmkm));
                if (error) return toast(error.message, "error");
                toast("UMKM dihapus.");
                loadAllData();
            });
        });
    }

    $("umkmForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            let fotoUrl = $("umkmFotoUrl").value.trim() || "assets/images/desa.jpg";
            const file = $("umkmFotoFile").files[0];
            if (file) {
                toast("Mengunggah foto produk UMKM...", "info");
                fotoUrl = await uploadToBucket("desa-images", file, "umkm");
            }
            const payload = {
                nama_produk: $("umkmProduk").value.trim(),
                nama_usaha: $("umkmUsaha").value.trim(),
                kategori: $("umkmKategori").value,
                pemilik: $("umkmPemilik").value.trim() || null,
                dusun: $("umkmDusun").value.trim() || null,
                jenis_produksi: $("umkmProduksi").value.trim() || null,
                kontak: $("umkmKontak").value.trim() || null,
                deskripsi: $("umkmDeskripsi").value.trim() || null,
                foto_url: fotoUrl,
            };
            const id = $("umkmId").value;
            const res = id
                ? await sb.from("umkm").update(payload).eq("id", Number(id))
                : await sb.from("umkm").insert(payload);
            if (res.error) throw res.error;
            toast("Data UMKM tersimpan!");
            resetUmkmForm();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // -------------------------------------------------
    // 6. PERANGKAT DESA
    // -------------------------------------------------
    function resetPerangkatForm() {
        $("perangkatForm").reset();
        $("perangkatId").value = "";
        $("perangkatFormTitle").textContent = "Tambah / Edit Perangkat Desa";
    }
    $("perangkatResetBtn")?.addEventListener("click", resetPerangkatForm);

    function renderPerangkat() {
        const tbody = $("perangkatTableBody");
        tbody.innerHTML = state.perangkat.map(p => `
            <tr>
                <td><img src="${esc(p.foto_url || "assets/images/staff-placeholder.svg")}" class="adm-thumb adm-thumb-round" alt=""></td>
                <td>
                    <strong>${esc(p.nama)}</strong>
                    <div class="small text-secondary">${esc(p.jabatan)}</div>
                </td>
                <td>${p.urutan ?? 0}</td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-outline-primary btn-sm me-1" data-edit-per="${p.id}"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-per="${p.id}"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-per]").forEach(btn => {
            btn.addEventListener("click", () => {
                const p = state.perangkat.find(x => x.id === Number(btn.dataset.editPer));
                if (!p) return;
                $("perangkatId").value = p.id;
                $("perangkatNama").value = p.nama || "";
                $("perangkatJabatan").value = p.jabatan || "";
                $("perangkatBagian").value = p.bagian || "staf";
                $("perangkatUrutan").value = p.urutan ?? 0;
                $("perangkatFotoUrl").value = p.foto_url || "";
                $("perangkatFormTitle").textContent = `Edit ${p.nama}`;
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll("[data-del-per]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus perangkat desa ini?")) return;
                const { error } = await sb.from("perangkat_desa").delete().eq("id", Number(btn.dataset.delPer));
                if (error) return toast(error.message, "error");
                toast("Perangkat desa dihapus.");
                loadAllData();
            });
        });
    }

    $("perangkatForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            let fotoUrl = $("perangkatFotoUrl").value.trim() || "assets/images/staff-placeholder.svg";
            const file = $("perangkatFotoFile").files[0];
            if (file) {
                toast("Mengunggah foto perangkat...", "info");
                fotoUrl = await uploadToBucket("desa-images", file, "perangkat");
            }
            const payload = {
                nama: $("perangkatNama").value.trim(),
                jabatan: $("perangkatJabatan").value.trim(),
                bagian: $("perangkatBagian").value,
                urutan: Number($("perangkatUrutan").value) || 0,
                foto_url: fotoUrl,
            };
            const id = $("perangkatId").value;
            const res = id
                ? await sb.from("perangkat_desa").update(payload).eq("id", Number(id))
                : await sb.from("perangkat_desa").insert(payload);
            if (res.error) throw res.error;
            toast("Data perangkat desa tersimpan!");
            resetPerangkatForm();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // -------------------------------------------------
    // 7. PROFIL & SEJARAH DESA
    // -------------------------------------------------
    function fillProfilForm() {
        const p = state.profil;
        if (!p) return;
        $("profLuas").value = p.luas_wilayah || "";
        $("profPenduduk").value = p.jumlah_penduduk || "";
        $("profDusun").value = p.jumlah_dusun || "";
        $("profTelepon").value = p.telepon || "";
        $("profEmail").value = p.email || "";
        $("profJam").value = p.jam_pelayanan || "";
        $("profAlamat").value = p.alamat || "";
        $("profDeskripsi").value = p.deskripsi || "";
        $("profVisi").value = p.visi || "";
        $("profMisi").value = Array.isArray(p.misi) ? p.misi.join("\n") : "";
        $("profSejarah").value = p.sejarah || "";
    }

    $("profilForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const misiArr = $("profMisi").value.split("\n").map(s => s.trim()).filter(Boolean);
        const { error } = await sb.from("profil_desa").upsert({
            id: 1,
            luas_wilayah: $("profLuas").value.trim(),
            jumlah_penduduk: $("profPenduduk").value.trim(),
            jumlah_dusun: $("profDusun").value.trim(),
            telepon: $("profTelepon").value.trim(),
            email: $("profEmail").value.trim(),
            jam_pelayanan: $("profJam").value.trim(),
            alamat: $("profAlamat").value.trim(),
            deskripsi: $("profDeskripsi").value.trim(),
            visi: $("profVisi").value.trim(),
            misi: misiArr,
            sejarah: $("profSejarah").value.trim() || null,
            updated_at: new Date().toISOString(),
        });
        if (error) return toast(error.message, "error");
        toast("Profil & Sejarah Desa berhasil disimpan!");
        loadAllData();
    });

    // -------------------------------------------------
    // 8. STATISTIK & POTENSI
    // -------------------------------------------------
    function renderStatistik() {
        const tbody = $("statistikTableBody");
        tbody.innerHTML = state.statistik.map(s => `
            <tr>
                <td><span class="badge text-bg-light border text-dark">${esc(s.kategori)}</span></td>
                <td>${esc(s.label)}</td>
                <td><input type="number" class="form-control form-control-sm" id="statVal-${s.id}" value="${s.nilai}" min="0"></td>
                <td class="text-end">
                    <button type="button" class="btn btn-outline-success btn-sm" data-save-stat="${s.id}">Simpan</button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-save-stat]").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = Number(btn.dataset.saveStat);
                const val = Number($(`statVal-${id}`).value) || 0;
                const { error } = await sb.from("statistik").update({ nilai: val }).eq("id", id);
                if (error) return toast(error.message, "error");
                toast("Angka statistik diperbarui!");
            });
        });
    }

    function resetPotensiForm() {
        $("potensiForm").reset();
        $("potensiId").value = "";
    }
    $("potensiResetBtn")?.addEventListener("click", resetPotensiForm);

    function renderPotensi() {
        const tbody = $("potensiTableBody");
        tbody.innerHTML = state.potensi.map(p => `
            <tr>
                <td><img src="${esc(p.foto_url || "assets/images/desa.jpg")}" class="adm-thumb" alt=""></td>
                <td>
                    <strong>${esc(p.judul)}</strong>
                    <div class="small text-secondary">${esc((p.deskripsi || "").slice(0, 60))}</div>
                </td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-outline-primary btn-sm me-1" data-edit-pot="${p.id}"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-pot="${p.id}"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-pot]").forEach(btn => {
            btn.addEventListener("click", () => {
                const p = state.potensi.find(x => x.id === Number(btn.dataset.editPot));
                if (!p) return;
                $("potensiId").value = p.id;
                $("potensiJudul").value = p.judul || "";
                $("potensiKategori").value = p.kategori || "";
                $("potensiDeskripsi").value = p.deskripsi || "";
                $("potensiFotoUrl").value = p.foto_url || "";
            });
        });

        tbody.querySelectorAll("[data-del-pot]").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Hapus sektor potensi ini?")) return;
                const { error } = await sb.from("potensi").delete().eq("id", Number(btn.dataset.delPot));
                if (error) return toast(error.message, "error");
                toast("Potensi desa dihapus.");
                loadAllData();
            });
        });
    }

    $("potensiForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            let fotoUrl = $("potensiFotoUrl").value.trim() || "assets/images/desa.jpg";
            const file = $("potensiFotoFile").files[0];
            if (file) {
                toast("Mengunggah foto potensi...", "info");
                fotoUrl = await uploadToBucket("desa-images", file, "potensi");
            }
            const payload = {
                judul: $("potensiJudul").value.trim(),
                kategori: $("potensiKategori").value.trim() || "umum",
                deskripsi: $("potensiDeskripsi").value.trim() || null,
                foto_url: fotoUrl,
            };
            const id = $("potensiId").value;
            const res = id
                ? await sb.from("potensi").update(payload).eq("id", Number(id))
                : await sb.from("potensi").insert(payload);
            if (res.error) throw res.error;
            toast("Potensi desa tersimpan!");
            resetPotensiForm();
            loadAllData();
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Boot
    checkSession();
})();

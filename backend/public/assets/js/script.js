// =====================================================
// DESA PAGERKIDUL — MAIN CLIENT SCRIPT
// Charts (with value labels), Map, Hero Slider,
// Count-up Stats, Filters, Interactive Pengaduan, Back-to-Top
// =====================================================

// 1. CHARTS (statistik.html)
if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = "Poppins";
    Chart.defaults.color = "#475569";
    Chart.defaults.borderColor = "#E5E7EB";
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;
}

const barValueLabelPlugin = {
    id: "barValueLabels",
    afterDatasetsDraw(chart) {
        if (chart.config.type !== "bar") return;
        const { ctx } = chart;
        ctx.save();
        ctx.font = "600 12px Poppins, sans-serif";
        ctx.fillStyle = "#1A312C";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        chart.data.datasets.forEach((dataset, i) => {
            const meta = chart.getDatasetMeta(i);
            meta.data.forEach((bar, idx) => {
                const val = dataset.data[idx];
                if (val == null) return;
                ctx.fillText(Number(val).toLocaleString("id-ID"), bar.x, bar.y - 6);
            });
        });
        ctx.restore();
    }
};

function createBarChart(id, labels, data, colors) {
    if (typeof Chart === "undefined") return;
    const canvas = document.getElementById(id);
    if (!canvas) return;

    return new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors,
                borderRadius: 12,
                borderSkipped: false,
                maxBarThickness: 48
            }]
        },
        plugins: [barValueLabelPlugin],
        options: {
            layout: { padding: { top: 22 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${Number(ctx.raw).toLocaleString("id-ID")} jiwa`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: "#ECECEC" },
                    ticks: { stepSize: 200 }
                },
                x: {
                    grid: { display: false }
                }
            },
            animation: {
                duration: 900,
                easing: "easeOutQuart"
            }
        }
    });
}

createBarChart(
    "pendidikanChart",
    ["SD", "SMP", "SMA", "D3/S1"],
    [950, 700, 1200, 390],
    ["#4E7A52", "#7A9E7E", "#C3B091", "#8C6A43"]
);

createBarChart(
    "pekerjaanChart",
    ["Petani", "Nelayan", "UMKM", "PNS", "Pelajar"],
    [900, 350, 280, 110, 600],
    ["#4E7A52", "#A7C4A0", "#D8C3A5", "#B08968", "#7A9E7E"]
);

createBarChart(
    "umurChart",
    ["0-14", "15-24", "25-44", "45-59", "60+"],
    [420, 580, 1030, 720, 490],
    ["#BFD8B8", "#91B493", "#6C8E6B", "#D6B98C", "#A47149"]
);

const genderCanvas = document.getElementById("genderChart");
if (genderCanvas && typeof Chart !== "undefined") {
    new Chart(genderCanvas, {
        type: "doughnut",
        data: {
            labels: ["Laki-laki (1.635)", "Perempuan (1.605)"],
            datasets: [{
                data: [1635, 1605],
                backgroundColor: ["#4E7A52", "#D6B98C"],
                borderWidth: 0,
                hoverOffset: 12
            }]
        },
        options: {
            cutout: "70%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const total = 1635 + 1605;
                            const pct = ((ctx.raw / total) * 100).toFixed(1);
                            return `${ctx.label}: ${pct}%`;
                        }
                    }
                }
            },
            animation: { duration: 900 }
        }
    });
}

// 2. NAVBAR SCROLL & SMOOTH ANCHOR
const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 60);
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - 92,
            behavior: "smooth"
        });
    });
});

// 3. LEAFLET MAP (index.html)
const mapElement = document.getElementById("map");
if (mapElement && typeof L !== "undefined") {
    const coords = [-8.235525127926323, 111.34915231024438];
    const initMap = () => {
        if (mapElement._leaflet_id) return;
        const map = L.map("map", { zoomControl: true }).setView(coords, 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap"
        }).addTo(map);
        L.marker(coords)
            .addTo(map)
            .bindPopup("<b>Kantor Desa Pagerkidul</b><br>Kec. Sudimoro, Kab. Pacitan");
        setTimeout(() => map.invalidateSize(), 200);
        setTimeout(() => map.invalidateSize(), 600);
    };
    requestAnimationFrame(() => requestAnimationFrame(initMap));
    window.addEventListener("load", initMap, { once: true });
}

// 4. HERO SLIDESHOW (index.html)
(function () {
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    if (!slides.length) return;

    const dotsWrap = document.querySelector(".hero-dots");
    let cur = 0;
    let timer = null;

    slides.forEach((_, i) => {
        const d = document.createElement("button");
        d.className = "hero-dot" + (i === 0 ? " active" : "");
        d.type = "button";
        d.setAttribute("aria-label", "Foto " + (i + 1));
        d.addEventListener("click", () => { go(i); restart(); });
        if (dotsWrap) dotsWrap.appendChild(d);
    });
    const dots = Array.from(document.querySelectorAll(".hero-dot"));

    function go(n) {
        slides[cur].classList.remove("active");
        if (dots[cur]) dots[cur].classList.remove("active");
        cur = (n + slides.length) % slides.length;
        slides[cur].classList.add("active");
        if (dots[cur]) dots[cur].classList.add("active");
    }
    function start() { timer = setInterval(() => go(cur + 1), 4000); }
    function stop() { if (timer) clearInterval(timer); }
    function restart() { stop(); start(); }

    document.querySelector(".hero-prev")?.addEventListener("click", () => { go(cur - 1); restart(); });
    document.querySelector(".hero-next")?.addEventListener("click", () => { go(cur + 1); restart(); });

    const hero = document.querySelector(".hero-full");
    if (hero) {
        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
    }
    start();
})();

// 5. STAT NUMBER COUNT-UP (index.html)
(function () {
    const els = Array.from(document.querySelectorAll(".stat-number[data-count]"));
    if (!els.length) return;

    const fmt = (n) => Math.round(n).toLocaleString("id-ID");
    function animate(el) {
        const target = parseInt(el.getAttribute("data-count"), 10) || 0;
        const dur = 1200;
        let t0 = null;
        function tick(t) {
            if (!t0) t0 = t;
            const p = Math.min((t - t0) / dur, 1);
            el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    animate(e.target);
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.35 });
        els.forEach(el => io.observe(el));
    } else {
        els.forEach(animate);
    }
})();

// 6. GENERIC LIVE FILTER & SEARCH (perangkat.html, umkm.html, berita.html)
(function () {
    document.querySelectorAll("[data-filter-root]").forEach(root => {
        const buttons = Array.from(root.querySelectorAll("[data-filter-btn]"));
        const searchInput = root.querySelector("[data-filter-search]");
        const emptyState = root.querySelector("[data-filter-empty]");
        const countBadge = root.querySelector("[data-filter-count]");
        let activeCat = "all";

        function apply() {
            const items = Array.from(root.querySelectorAll("[data-filter-item]"));
            const q = (searchInput?.value || "").trim().toLowerCase();
            let visible = 0;
            items.forEach(item => {
                const cat = (item.getAttribute("data-category") || "").toLowerCase();
                const text = (item.getAttribute("data-search") || item.textContent || "").toLowerCase();
                const matchCat = activeCat === "all" || cat === activeCat;
                const matchQ = !q || text.includes(q);
                const show = matchCat && matchQ;
                item.classList.toggle("d-none", !show);
                if (show) visible++;
            });
            if (emptyState) emptyState.classList.toggle("d-none", visible > 0);
            if (countBadge) countBadge.textContent = `${visible} ditampilkan`;
        }

        buttons.forEach(btn => {
            btn.addEventListener("click", () => {
                buttons.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                activeCat = (btn.getAttribute("data-filter-btn") || "all").toLowerCase();
                apply();
            });
        });

        searchInput?.addEventListener("input", apply);
        apply();
    });
})();

// 7. INTERACTIVE PENGADUAN FORM (layanan.html — localStorage + ready for Supabase)
(function () {
    const form = document.getElementById("complaintForm");
    if (!form) return;

    const STORAGE_KEY = "pagerkidul_complaints_v1";
    const alertBox = document.getElementById("complaintAlert");
    const listWrap = document.getElementById("complaintHistory");

    function loadTickets() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        } catch {
            return [];
        }
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, s => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[s]));
    }

    function renderTickets() {
        if (!listWrap) return;
        const tickets = loadTickets();
        if (!tickets.length) {
            listWrap.innerHTML = '<p class="text-secondary small mb-0">Belum ada laporan yang dikirim dari perangkat ini.</p>';
            return;
        }
        listWrap.innerHTML = tickets.slice(0, 5).map(t => `
            <div class="ticket-item">
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                    <span class="ticket-code">${escapeHtml(t.code)}</span>
                    <small class="text-secondary">${escapeHtml(t.date)} · ${escapeHtml(t.dusun)}</small>
                </div>
                <strong class="d-block">${escapeHtml(t.subject)}</strong>
                <small class="text-secondary d-block">${escapeHtml(t.category)} — Status: <span class="text-success fw-semibold">Tercatat (Menunggu Verifikasi Desa)</span></small>
            </div>
        `).join("");
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = form.querySelector("#complaintName").value.trim();
        const dusun = form.querySelector("#complaintDusun").value;
        const category = form.querySelector("#complaintCategory").value;
        const subject = form.querySelector("#complaintSubject").value.trim();
        const message = form.querySelector("#complaintMessage").value.trim();
        const phone = form.querySelector("#complaintPhone").value.trim();

        if (!name || !subject || !message) {
            alertBox.className = "alert alert-warning mt-3";
            alertBox.textContent = "Mohon lengkapi nama, judul laporan, dan uraian pengaduan.";
            return;
        }

        const code = "PGK-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
        const entry = {
            code,
            name,
            dusun,
            category,
            subject,
            message,
            phone,
            date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
        };

        let syncedToServer = false;
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        if (typeof window.submitComplaintToBackend === "function") {
            try {
                await window.submitComplaintToBackend(entry);
                syncedToServer = true;
            } catch (_) {
                syncedToServer = false;
            }
        }
        if (submitBtn) submitBtn.disabled = false;

        entry.synced = syncedToServer;
        const tickets = loadTickets();
        tickets.unshift(entry);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets.slice(0, 20)));

        alertBox.className = "alert alert-success mt-3";
        alertBox.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i>Terima kasih <strong>${escapeHtml(name)}</strong>! Laporan Anda ${syncedToServer ? "<strong>berhasil terkirim ke database Pemerintah Desa</strong>" : "tercatat secara lokal"} dengan nomor tiket <strong>${code}</strong>. Silakan simpan nomor ini untuk tindak lanjut.`;
        form.reset();
        renderTickets();
    });

    renderTickets();
})();

// 8. FLOATING BACK-TO-TOP BUTTON (Global)
(function () {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "Kembali ke atas");
    btn.innerHTML = '<i class="bi bi-arrow-up"></i>';
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(btn);

    window.addEventListener("scroll", () => {
        btn.classList.toggle("show", window.scrollY > 360);
    }, { passive: true });
})();

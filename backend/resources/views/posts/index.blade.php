@extends('layouts.app')

@section('title', 'Berita & Pengumuman — Desa Pagerkidul')
@section('meta_description', 'Berita kegiatan, jadwal layanan, dan pengumuman resmi Pemerintah Desa Pagerkidul.')

@section('content')
    <section class="about py-5 page-first" id="berita">
        <div class="container">
            <div class="section-title">
                <h1>Berita &amp; Pengumuman</h1>
                <p>
                    Kabar kegiatan, jadwal layanan, dan pengumuman resmi dari
                    Pemerintah Desa Pagerkidul.
                </p>
            </div>

            <div id="laravelBeritaApp" data-endpoint="{{ route('posts.index') }}">
                <div class="news-search-panel">
                    <form id="lvNewsForm" method="GET" action="{{ route('posts.index') }}" class="news-search-form" role="search">
                        <i class="bi bi-search news-search-icon" aria-hidden="true"></i>
                        <input
                            type="search"
                            name="q"
                            id="lvNewsInput"
                            value="{{ $q }}"
                            class="news-search-input"
                            placeholder="Telusuri berita, jadwal layanan, atau pengumuman desa..."
                            aria-label="Telusuri berita atau pengumuman"
                            autocomplete="off"
                        >
                        <input type="hidden" name="category" id="lvNewsCatInput" value="{{ $category }}">
                        <input type="hidden" name="sort" id="lvNewsSortInput" value="{{ $sort }}">
                        <button type="button" id="lvNewsClear" class="news-search-clear {{ $q === '' ? 'd-none' : '' }}" aria-label="Hapus kata kunci">
                            <i class="bi bi-x-lg"></i>
                        </button>
                        <button type="submit" class="btn btn-success news-search-submit">
                            <i class="bi bi-search me-1"></i>Telusuri
                        </button>
                    </form>

                    <div class="news-search-controls">
                        <div class="filter-pills" role="group" aria-label="Filter kategori berita">
                            @foreach (['all' => 'Semua', 'pengumuman' => 'Pengumuman', 'layanan' => 'Layanan', 'kegiatan' => 'Kegiatan'] as $key => $label)
                                <button type="button" class="filter-btn {{ $category === $key ? 'active' : '' }}" data-lv-cat="{{ $key }}">
                                    {{ $label }}
                                </button>
                            @endforeach
                        </div>

                        <div class="news-sort-wrap">
                            <label for="lvNewsSort" class="small text-secondary mb-0">Urutkan:</label>
                            <select id="lvNewsSort" class="form-select form-select-sm news-sort-select" style="width: auto;">
                                <option value="desc" {{ $sort === 'desc' ? 'selected' : '' }}>Terbaru</option>
                                <option value="asc" {{ $sort === 'asc' ? 'selected' : '' }}>Terlama</option>
                            </select>
                        </div>
                    </div>

                    <div class="news-status-bar">
                        <span id="lvNewsSummary">Menampilkan {{ $posts->count() }} berita &amp; pengumuman{{ $q !== '' ? ' untuk "' . $q . '"' : '' }}</span>
                        <span id="lvNewsSync" class="db-sync-pill">
                            <span class="db-sync-dot"></span>Tersinkron Database
                        </span>
                    </div>
                </div>

                <div class="row g-4" id="lvNewsGrid">
                    @foreach ($posts as $post)
                        @php
                            $cover = $post->cover_image
                                ? (str_starts_with($post->cover_image, 'assets/')
                                    ? asset($post->cover_image)
                                    : asset('storage/' . $post->cover_image))
                                : asset('assets/images/desa.jpg');
                        @endphp
                        <div class="col-md-6">
                            <article class="news-card">
                                <img src="{{ $cover }}" alt="{{ $post->title }}" class="news-card-img">
                                <div class="news-card-body">
                                    <div class="news-meta">
                                        <span class="badge-category mb-0">{{ ucfirst($post->category) }}</span>
                                        <span><i class="bi bi-calendar3 me-1"></i>{{ ($post->published_at ?? $post->created_at)?->translatedFormat('d F Y') }}</span>
                                    </div>
                                    <h3>{{ $post->title }}</h3>
                                    <p>{{ $post->excerpt ?: \Illuminate\Support\Str::limit($post->body, 170) }}</p>
                                    <button
                                        type="button"
                                        class="btn btn-outline-success btn-sm align-self-start mt-auto px-3"
                                        data-bs-toggle="modal"
                                        data-bs-target="#postModal-{{ $post->id }}"
                                    >
                                        Baca Selengkapnya <i class="bi bi-arrow-right ms-1"></i>
                                    </button>
                                </div>
                            </article>
                        </div>

                        <div class="modal fade" id="postModal-{{ $post->id }}" tabindex="-1" aria-hidden="true">
                            <div class="modal-dialog modal-dialog-centered modal-lg">
                                <div class="modal-content rounded-4 border-0 shadow">
                                    <div class="modal-header border-0 pb-0">
                                        <h5 class="modal-title fw-bold">{{ $post->title }}</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
                                    </div>
                                    <div class="modal-body">
                                        <p class="text-secondary small mb-3">
                                            {{ ($post->published_at ?? $post->created_at)?->translatedFormat('d F Y') }}
                                            &middot; {{ ucfirst($post->category) }}
                                            &middot; Pemerintah Desa Pagerkidul
                                        </p>
                                        <div style="white-space: pre-line; line-height: 1.8;">{{ $post->body }}</div>
                                    </div>
                                    <div class="modal-footer border-0 pt-0">
                                        <button type="button" class="btn btn-success btn-sm px-4" data-bs-dismiss="modal">Tutup</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    @endforeach
                </div>

                <div class="chart-card text-center mt-4 {{ $posts->isNotEmpty() ? 'd-none' : '' }}" id="lvNewsEmpty">
                    <i class="bi bi-search" style="font-size: 38px; color: var(--primary);"></i>
                    <h5 class="mt-3 mb-1">Tidak ditemukan berita atau pengumuman yang sesuai</h5>
                    <p class="text-secondary small mb-3">Coba gunakan kata kunci lain atau pilih kategori Semua.</p>
                    <a href="{{ route('posts.index') }}" class="btn btn-outline-success btn-sm px-4">
                        <i class="bi bi-arrow-counterclockwise me-1"></i>Reset Pencarian
                    </a>
                </div>
            </div>
        </div>
    </section>
@endsection

@push('scripts')
<script>
(function () {
    const app = document.getElementById("laravelBeritaApp");
    if (!app) return;
    const form = document.getElementById("lvNewsForm");
    const input = document.getElementById("lvNewsInput");
    const clearBtn = document.getElementById("lvNewsClear");
    const catInput = document.getElementById("lvNewsCatInput");
    const sortInput = document.getElementById("lvNewsSortInput");
    const sortSelect = document.getElementById("lvNewsSort");

    input?.addEventListener("input", () => {
        clearBtn?.classList.toggle("d-none", !input.value.trim());
    });

    clearBtn?.addEventListener("click", () => {
        input.value = "";
        form.submit();
    });

    app.querySelectorAll("[data-lv-cat]").forEach(btn => {
        btn.addEventListener("click", () => {
            catInput.value = btn.getAttribute("data-lv-cat") || "all";
            form.submit();
        });
    });

    sortSelect?.addEventListener("change", () => {
        sortInput.value = sortSelect.value;
        form.submit();
    });
})();
</script>
@endpush

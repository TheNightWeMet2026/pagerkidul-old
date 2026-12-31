@extends('layouts.app')

@section('title', 'UMKM — Desa Pagerkidul')
@section('meta_description', 'Produk unggulan UMKM masyarakat Desa Pagerkidul.')

@section('content')
    <section class="umkm-showcase page-first" id="umkm">
        <div class="container">
            <div class="section-title">
                <h1>Produk Unggulan UMKM</h1>
                <p>
                    Berbagai produk unggulan hasil karya masyarakat
                    Desa Pagerkidul yang menjadi potensi ekonomi lokal.
                </p>
            </div>

            <div data-filter-root>
                <div class="filter-toolbar">
                    <div class="filter-pills" role="group" aria-label="Filter kategori UMKM">
                        <button type="button" class="filter-btn active" data-filter-btn="all">Semua</button>
                        <button type="button" class="filter-btn" data-filter-btn="makanan">Makanan</button>
                        <button type="button" class="filter-btn" data-filter-btn="minuman">Minuman</button>
                        <button type="button" class="filter-btn" data-filter-btn="kerajinan">Kerajinan</button>
                    </div>
                    <div class="filter-search">
                        <i class="bi bi-search"></i>
                        <input type="search" data-filter-search placeholder="Cari produk, UMKM, atau dusun..." aria-label="Cari UMKM">
                    </div>
                </div>

                <div class="umkm-timeline">
                    @forelse ($umkms as $index => $umkm)
                        @php
                            $whatsappNumber = $umkm->phone ? preg_replace('/[^0-9]/', '', $umkm->phone) : '';
                            if (str_starts_with($whatsappNumber, '0')) {
                                $whatsappNumber = '62' . substr($whatsappNumber, 1);
                            }
                            $hasWa = strlen($whatsappNumber) >= 10;
                        @endphp
                        <div class="umkm-item" data-filter-item data-category="{{ strtolower($umkm->category ?? 'lainnya') }}">
                            <div class="timeline-dot">{{ $index + 1 }}</div>
                            <div class="row align-items-center gy-4">
                                <div class="col-lg-4">
                                    <img
                                        src="{{ $umkm->image ? asset('storage/' . $umkm->image) : asset('assets/images/desa.jpg') }}"
                                        class="umkm-photo"
                                        alt="Foto {{ $umkm->product_name }}"
                                    >
                                </div>
                                <div class="col-lg-5">
                                    <span class="badge-category">{{ ucfirst($umkm->category ?? 'UMKM') }}</span>
                                    <h3>{{ $umkm->product_name }}</h3>
                                    <div class="umkm-meta">
                                        @if ($umkm->business_name)
                                            <span><i class="bi bi-person-fill"></i>{{ $umkm->business_name }}</span>
                                        @endif
                                        @if ($umkm->hamlet)
                                            <span><i class="bi bi-geo-alt-fill"></i>Dusun {{ $umkm->hamlet }}</span>
                                        @endif
                                    </div>
                                    @if ($umkm->description)
                                        <p>{{ $umkm->description }}</p>
                                    @endif
                                </div>
                                <div class="col-lg-3">
                                    <div class="owner-card">
                                        <div>
                                            <small>Pemilik</small>
                                            <h6>{{ $umkm->owner_name ?: '-' }}</h6>
                                        </div>
                                        <div>
                                            <small>Produksi</small>
                                            <h6>{{ $umkm->production_type ?: 'UMKM Lokal' }}</h6>
                                        </div>
                                        <div>
                                            <small>Kontak</small>
                                            @if ($hasWa)
                                                <a
                                                    href="https://wa.me/{{ $whatsappNumber }}?text={{ urlencode('Halo, saya tertarik dengan produk ' . $umkm->product_name . ' dari Desa Pagerkidul.') }}"
                                                    class="btn btn-success btn-sm w-100 mt-1"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <i class="bi bi-whatsapp me-1"></i>Hubungi Penjual
                                                </a>
                                            @else
                                                <h6>{{ $umkm->phone ?: 'Hubungi Kantor Desa' }}</h6>
                                            @endif
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    @empty
                        <div class="chart-card text-center">
                            <p class="mb-0 text-secondary">Data UMKM desa belum tersedia.</p>
                        </div>
                    @endforelse
                </div>

                <div class="chart-card text-center mt-4 d-none" data-filter-empty>
                    <i class="bi bi-search" style="font-size: 34px; color: var(--primary);"></i>
                    <h5 class="mt-3 mb-1">Produk UMKM tidak ditemukan</h5>
                    <p class="text-secondary small mb-0">Coba ubah kata kunci pencarian atau pilih kategori Semua.</p>
                </div>
            </div>

            <div class="text-center mt-5">
                <a href="{{ route('potentials.index') }}" class="btn btn-success px-5">
                    <i class="bi bi-compass me-2"></i>Lihat Potensi Desa Lainnya
                </a>
            </div>
        </div>
    </section>
@endsection

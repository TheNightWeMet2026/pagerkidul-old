@extends('layouts.app')

@section('title', 'Wilayah Desa — Desa Pagerkidul')
@section('meta_description', 'Informasi wilayah administratif dan pembagian 5 dusun di Desa Pagerkidul.')

@section('content')
    <section class="about py-5 page-first" id="wilayah">
        <div class="container">
            <div class="section-title">
                <h1>Wilayah Desa Pagerkidul</h1>
                <p>
                    Gambaran umum wilayah administratif Desa Pagerkidul,
                    Kecamatan Sudimoro, Kabupaten Pacitan, beserta pembagian
                    wilayah untuk masing-masing dusun.
                </p>
            </div>

            <div class="row g-4">
                <div class="col-6 col-lg-3">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="bi bi-geo-alt-fill"></i></div>
                        <h3>1.250 Ha</h3>
                        <p>Luas Wilayah</p>
                    </div>
                </div>
                <div class="col-6 col-lg-3">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="bi bi-diagram-3-fill"></i></div>
                        <h3>{{ $hamlets->count() }} Dusun</h3>
                        <p>Pembagian Wilayah</p>
                    </div>
                </div>
                <div class="col-6 col-lg-3">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="bi bi-pin-map-fill"></i></div>
                        <h3>Sudimoro</h3>
                        <p>Kecamatan</p>
                    </div>
                </div>
                <div class="col-6 col-lg-3">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="bi bi-map-fill"></i></div>
                        <h3>Pacitan</h3>
                        <p>Kabupaten, Jawa Timur</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="dashboard py-5" id="dusun">
        <div class="container">
            <div class="section-title">
                <h2>Pembagian Wilayah per Dusun</h2>
                <p>
                    Profil masing-masing dusun di Desa Pagerkidul dikelola langsung oleh Pemerintah Desa.
                </p>
            </div>

            @if ($hamlets->isNotEmpty())
                <div class="dusun-pills" aria-label="Navigasi cepat dusun">
                    @foreach ($hamlets as $hamlet)
                        <a href="#dusun-{{ \Illuminate\Support\Str::slug($hamlet->name) }}" class="dusun-pill">
                            <i class="bi bi-geo-alt"></i> {{ $hamlet->name }}
                        </a>
                    @endforeach
                </div>
            @endif

            <div class="row g-4 justify-content-center">
                @forelse ($hamlets as $hamlet)
                    @php
                        $hasDetail = $hamlet->area_ha || $hamlet->rt_rw || $hamlet->population_kk;
                        $photoUrl = $hamlet->head_photo
                            ? (str_starts_with($hamlet->head_photo, 'assets/')
                                ? asset($hamlet->head_photo)
                                : asset('storage/' . $hamlet->head_photo))
                            : asset('assets/images/staff-placeholder.svg');
                    @endphp
                    <div class="col-lg-6" id="dusun-{{ \Illuminate\Support\Str::slug($hamlet->name) }}">
                        <div class="dusun-card">
                            <div class="dusun-card-header">
                                <div>
                                    <span class="dusun-code">{{ $hamlet->code }}</span>
                                    <h3>{{ $hamlet->name }}</h3>
                                </div>
                                @if ($hasDetail)
                                    <span class="dusun-code"><i class="bi bi-check-circle-fill me-1"></i>Data terverifikasi</span>
                                @else
                                    <span class="dusun-status"><i class="bi bi-clock-history"></i> Data menyusul</span>
                                @endif
                            </div>

                            <div class="dusun-head-info">
                                <img src="{{ $photoUrl }}" alt="{{ $hamlet->head_name }}, Kepala {{ $hamlet->name }}">
                                <div>
                                    <small>Kepala Dusun</small>
                                    <strong>{{ $hamlet->head_name }}</strong>
                                </div>
                            </div>

                            <div class="dusun-metrics">
                                <div class="dusun-metric">
                                    <small>Luas Wilayah</small>
                                    <span>{{ $hamlet->area_ha ?: 'Menyusul' }}</span>
                                </div>
                                <div class="dusun-metric">
                                    <small>Jumlah RT / RW</small>
                                    <span>{{ $hamlet->rt_rw ?: 'Menyusul' }}</span>
                                </div>
                                <div class="dusun-metric">
                                    <small>Penduduk / KK</small>
                                    <span>{{ $hamlet->population_kk ?: 'Menyusul' }}</span>
                                </div>
                            </div>

                            <p class="dusun-desc">{{ $hamlet->description ?: 'Profil wilayah sedang dihimpun oleh Pemerintah Desa.' }}</p>
                        </div>
                    </div>
                @empty
                    <div class="col-12">
                        <div class="chart-card text-center">
                            <p class="mb-0 text-secondary">Data wilayah dusun belum tersedia.</p>
                        </div>
                    </div>
                @endforelse
            </div>

            <div class="text-center mt-5">
                <a href="{{ route('statistics.index') }}" class="btn btn-outline-success me-2 mb-2">
                    <i class="bi bi-bar-chart-fill me-2"></i>Lihat Statistik &amp; Demografi
                </a>
                <a href="{{ route('home') }}#lokasi" class="btn btn-success mb-2">
                    <i class="bi bi-map-fill me-2"></i>Lihat Peta Lokasi Desa
                </a>
            </div>
        </div>
    </section>
@endsection

@extends('layouts.app')

@section('title', 'Sejarah Desa — Desa Pagerkidul')
@section('meta_description', 'Asal-usul dan perjalanan sejarah Desa Pagerkidul, Kecamatan Sudimoro, Kabupaten Pacitan.')

@section('content')
    <section class="about py-5 page-first" id="sejarah">
        <div class="container">
            <div class="section-title">
                <h1>Sejarah Desa Pagerkidul</h1>
                <p>
                    Penjelasan mengenai asal-usul dan perjalanan
                    Desa Pagerkidul dari masa ke masa.
                </p>
            </div>

            @if ($profile?->history)
                <div class="chart-card">
                    <div style="white-space: pre-line; line-height: 1.9; font-size: 15.5px; color: var(--text);">
                        {{ $profile->history }}
                    </div>
                </div>
            @else
                <div class="chart-card text-center">
                    <i class="bi bi-hourglass-split" style="font-size: 44px; color: var(--primary);"></i>
                    <h4 class="mt-3 justify-content-center border-0 pb-0">Sejarah desa sedang disusun</h4>
                    <p class="text-secondary mb-0">
                        Materi sejarah Desa Pagerkidul sedang dihimpun oleh Pemerintah Desa
                        dan dapat diperbarui sewaktu-waktu melalui panel admin.
                    </p>
                </div>
            @endif
        </div>
    </section>
@endsection

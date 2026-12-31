<footer class="footer">
    <div class="container">
        <div class="row gy-5">
            <div class="col-lg-4">
                <div class="footer-brand">
                    <img class="footer-logo" src="{{ asset('assets/images/logo-pacitan.jpg') }}" alt="Logo Desa Pagerkidul">
                    <h4>{{ $profile?->village_name ?? 'Desa Pagerkidul' }}</h4>
                </div>
                <p>
                    Website resmi Desa Pagerkidul sebagai media informasi,
                    pelayanan publik, transparansi pemerintahan,
                    dan promosi potensi desa.
                </p>
            </div>

            <div class="col-lg-2">
                <h5>Menu</h5>
                <ul>
                    <li><a href="{{ route('home') }}">Home</a></li>
                    <li><a href="{{ route('profile.index') }}">Profil Desa</a></li>
                    <li><a href="{{ route('officials.index') }}">Pemerintahan</a></li>
                    <li><a href="{{ route('statistics.index') }}">Data Desa</a></li>
                    <li><a href="{{ route('services.index') }}">Layanan Publik</a></li>
                    <li><a href="{{ route('potentials.index') }}">Potensi Desa</a></li>
                    <li><a href="{{ route('posts.index') }}">Berita &amp; Pengumuman</a></li>
                </ul>
            </div>

            <div class="col-lg-3">
                <h5>Kontak</h5>
                <ul>
                    <li><i class="bi bi-geo-alt"></i> {{ $profile?->address ?: 'Pacitan, Jawa Timur' }}</li>
                    <li><i class="bi bi-envelope"></i> <a href="mailto:{{ $profile?->email ?: 'pagerkidul.sudimoro@gmail.com' }}">{{ $profile?->email ?: 'pagerkidul.sudimoro@gmail.com' }}</a></li>
                    <li><i class="bi bi-telephone"></i> {{ $profile?->phone ?: '(0357) 000000' }}</li>
                </ul>
            </div>

            <div class="col-lg-3">
                <h5>Ikuti Kami</h5>
                <div class="social">
                    <a href="https://instagram.com/pemdes_pagerkidul" target="_blank" rel="noopener" aria-label="Instagram Desa Pagerkidul"><i class="bi bi-instagram"></i></a>
                    <a href="javascript:void(0)" class="social-disabled" aria-disabled="true" aria-label="Facebook Desa Pagerkidul (segera hadir)" title="Segera hadir"><i class="bi bi-facebook"></i></a>
                    <a href="javascript:void(0)" class="social-disabled" aria-disabled="true" aria-label="YouTube Desa Pagerkidul (segera hadir)" title="Segera hadir"><i class="bi bi-youtube"></i></a>
                </div>
            </div>
        </div>

        <hr>

        <div class="copyright">
            © {{ date('Y') }} {{ $profile?->village_name ?? 'Desa Pagerkidul' }}. All Rights Reserved.
        </div>
    </div>
</footer>

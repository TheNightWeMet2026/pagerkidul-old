<nav class="navbar navbar-expand-lg fixed-top">
    <div class="container">
        <a class="navbar-brand" href="{{ route('home') }}">
            <img src="{{ asset('assets/images/logo-pacitan.jpg') }}" alt="Logo Desa Pagerkidul">
            <span>{{ $profile?->village_name ?? 'Desa Pagerkidul' }}</span>
        </a>

        <button
            class="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarMenu"
            aria-controls="navbarMenu"
            aria-expanded="false"
            aria-label="Toggle navigasi"
        >
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarMenu">
            <ul class="navbar-nav mx-auto align-items-lg-center">
                <li class="nav-item">
                    <a class="nav-link {{ request()->routeIs('home') ? 'active' : '' }}" href="{{ route('home') }}">Home</a>
                </li>

                <li class="nav-item dropdown">
                    <a
                        class="nav-link dropdown-toggle {{ request()->routeIs('profile.*', 'history.*') ? 'active' : '' }}"
                        href="#"
                        role="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        Profil Desa<i class="bi bi-chevron-down nav-caret"></i>
                    </a>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="{{ route('history.index') }}">Sejarah</a></li>
                        <li><a class="dropdown-item" href="{{ route('profile.index') }}#visi-misi">Visi &amp; Misi</a></li>
                    </ul>
                </li>

                <li class="nav-item">
                    <a class="nav-link {{ request()->routeIs('officials.*') ? 'active' : '' }}" href="{{ route('officials.index') }}">Pemerintahan</a>
                </li>

                <li class="nav-item dropdown">
                    <a
                        class="nav-link dropdown-toggle {{ request()->routeIs('statistics.*', 'hamlets.*') ? 'active' : '' }}"
                        href="#"
                        role="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        Data Desa<i class="bi bi-chevron-down nav-caret"></i>
                    </a>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="{{ route('statistics.index') }}">Statistik &amp; Demografi</a></li>
                        <li><a class="dropdown-item" href="{{ route('hamlets.index') }}">Wilayah</a></li>
                    </ul>
                </li>

                <li class="nav-item dropdown">
                    <a
                        class="nav-link dropdown-toggle {{ request()->routeIs('services.*') ? 'active' : '' }}"
                        href="#"
                        role="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        Layanan Publik<i class="bi bi-chevron-down nav-caret"></i>
                    </a>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="{{ route('services.index') }}#administrasi">Administrasi</a></li>
                        <li><a class="dropdown-item" href="{{ route('services.index') }}#informasi">Informasi</a></li>
                        <li><a class="dropdown-item" href="{{ route('services.index') }}#pengaduan">Pengaduan</a></li>
                    </ul>
                </li>

                <li class="nav-item dropdown">
                    <a
                        class="nav-link dropdown-toggle {{ request()->routeIs('potentials.*', 'umkms.*') ? 'active' : '' }}"
                        href="#"
                        role="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        Potensi Desa<i class="bi bi-chevron-down nav-caret"></i>
                    </a>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="{{ route('potentials.index') }}">Ekonomi Lokal</a></li>
                        <li><a class="dropdown-item" href="{{ route('umkms.index') }}">UMKM Desa</a></li>
                    </ul>
                </li>

                <li class="nav-item">
                    <a class="nav-link {{ request()->routeIs('posts.*') ? 'active' : '' }}" href="{{ route('posts.index') }}">Berita &amp; Pengumuman</a>
                </li>
            </ul>

            <a class="btn btn-success btn-sm px-3 ms-lg-2 mt-2 mt-lg-0" href="{{ url('/admin') }}">
                <i class="bi bi-shield-lock me-1"></i>Admin
            </a>
        </div>
    </div>
</nav>

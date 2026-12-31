@extends('layouts.app')

@section('title', 'Layanan Publik — Desa Pagerkidul')
@section('meta_description', 'Persyaratan administrasi surat, informasi pelayanan, dan form pengaduan masyarakat Desa Pagerkidul.')

@section('content')
    <section class="about py-5 page-first" id="layanan">
        <div class="container">
            <div class="section-title">
                <h1>Layanan Publik Desa Pagerkidul</h1>
                <p>
                    Pelayanan administrasi, informasi, dan pengaduan bagi
                    masyarakat Desa Pagerkidul.
                </p>
            </div>

            <h3 class="mb-3" id="administrasi">Administrasi &amp; Persyaratan Surat</h3>

            <div class="service-steps">
                <div class="service-step-item">
                    <div class="service-step-num">1</div>
                    <div>
                        <h6 class="fw-bold mb-1">Siapkan Berkas</h6>
                        <small class="text-secondary">Centang daftar persyaratan surat yang dibutuhkan di bawah ini.</small>
                    </div>
                </div>
                <div class="service-step-item">
                    <div class="service-step-num">2</div>
                    <div>
                        <h6 class="fw-bold mb-1">Pengantar RT/RW &amp; Kantor Desa</h6>
                        <small class="text-secondary">Bawa berkas ke Kantor Desa pada {{ $profile?->service_hours ?: 'Senin–Jumat, 08.00–15.00 WIB' }}.</small>
                    </div>
                </div>
                <div class="service-step-item">
                    <div class="service-step-num">3</div>
                    <div>
                        <h6 class="fw-bold mb-1">Verifikasi &amp; Penerbitan</h6>
                        <small class="text-secondary">Petugas pelayanan memverifikasi data dan menerbitkan surat resmi desa.</small>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-lg-6">
                    <div class="chart-card h-100">
                        <h4><i class="bi bi-house-fill"></i> Surat Keterangan Domisili</h4>
                        <ul class="service-checklist">
                            <li><label><input type="checkbox"><span>Kartu Tanda Penduduk (KTP) asli &amp; fotokopi</span></label></li>
                            <li><label><input type="checkbox"><span>Kartu Keluarga (KK)</span></label></li>
                            <li><label><input type="checkbox"><span>Surat pengantar RT/RW setempat</span></label></li>
                        </ul>
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="chart-card h-100">
                        <h4><i class="bi bi-shop"></i> Surat Keterangan Usaha (SKU)</h4>
                        <ul class="service-checklist">
                            <li><label><input type="checkbox"><span>Kartu Tanda Penduduk (KTP)</span></label></li>
                            <li><label><input type="checkbox"><span>Kartu Keluarga (KK)</span></label></li>
                            <li><label><input type="checkbox"><span>Surat pengantar RT/RW setempat</span></label></li>
                            <li><label><input type="checkbox"><span>Keterangan jenis &amp; lokasi usaha</span></label></li>
                        </ul>
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="chart-card h-100">
                        <h4><i class="bi bi-file-earmark-text-fill"></i> Surat Keterangan Tidak Mampu (SKTM)</h4>
                        <ul class="service-checklist">
                            <li><label><input type="checkbox"><span>Kartu Tanda Penduduk (KTP)</span></label></li>
                            <li><label><input type="checkbox"><span>Kartu Keluarga (KK)</span></label></li>
                            <li><label><input type="checkbox"><span>Surat pengantar RT/RW setempat</span></label></li>
                        </ul>
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="chart-card h-100">
                        <h4><i class="bi bi-person-vcard-fill"></i> Pengantar KTP &amp; Kartu Keluarga</h4>
                        <ul class="service-checklist">
                            <li><label><input type="checkbox"><span>Kartu Keluarga (KK) lama, bagi perubahan data</span></label></li>
                            <li><label><input type="checkbox"><span>Surat pengantar RT/RW setempat</span></label></li>
                            <li><label><input type="checkbox"><span>Dokumen pendukung (akta lahir, buku nikah, dll.)</span></label></li>
                        </ul>
                    </div>
                </div>
            </div>

            <h3 class="mb-4 mt-5" id="informasi">Informasi Pelayanan</h3>

            <div class="info-card">
                <div class="info-item">
                    <div class="info-icon"><i class="bi bi-geo-alt-fill"></i></div>
                    <div class="info-content">
                        <h6>Kantor Desa Pagerkidul</h6>
                        <p>{{ $profile?->address ?: 'Desa Pagerkidul, Kecamatan Sudimoro, Kabupaten Pacitan, Jawa Timur' }}</p>
                    </div>
                </div>
                <div class="info-item">
                    <div class="info-icon"><i class="bi bi-clock-fill"></i></div>
                    <div class="info-content">
                        <h6>Jam Pelayanan</h6>
                        <p>{{ $profile?->service_hours ?: 'Senin - Jumat, 08.00 - 15.00 WIB' }}</p>
                    </div>
                </div>
                <div class="info-item mb-0">
                    <div class="info-icon"><i class="bi bi-envelope-fill"></i></div>
                    <div class="info-content">
                        <h6>Surel Resmi</h6>
                        <p><a href="mailto:{{ $profile?->email ?: 'pagerkidul.sudimoro@gmail.com' }}">{{ $profile?->email ?: 'pagerkidul.sudimoro@gmail.com' }}</a></p>
                    </div>
                </div>
            </div>

            <h3 class="mb-4 mt-5" id="pengaduan">Layanan Pengaduan &amp; Aspirasi Warga</h3>

            @if (session('complaint_ticket'))
                <div class="alert alert-success rounded-4 mb-4">
                    <i class="bi bi-check-circle-fill me-2"></i>
                    Terima kasih <strong>{{ session('complaint_name') }}</strong>! Laporan Anda berhasil tersimpan di sistem Pemerintah Desa dengan nomor tiket <strong>{{ session('complaint_ticket') }}</strong>.
                </div>
            @endif

            @if ($errors->any())
                <div class="alert alert-danger rounded-4 mb-4">
                    <ul class="mb-0">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <div class="row g-4 align-items-stretch">
                <div class="col-lg-7">
                    <div class="info-card">
                        <h5 class="fw-bold mb-1">Kirim Laporan / Aspirasi Online</h5>
                        <p class="text-secondary small mb-4">
                            Laporan Anda langsung masuk ke panel admin Pemerintah Desa dan mendapatkan nomor tiket otomatis.
                        </p>

                        <form method="POST" action="{{ route('complaints.store') }}" class="complaint-form">
                            @csrf
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label for="reporter_name" class="form-label">Nama Lengkap *</label>
                                    <input type="text" id="reporter_name" name="reporter_name" value="{{ old('reporter_name') }}" class="form-control" required>
                                </div>
                                <div class="col-md-6">
                                    <label for="hamlet_name" class="form-label">Asal Dusun *</label>
                                    <select id="hamlet_name" name="hamlet_name" class="form-select" required>
                                        @foreach ($hamlets as $hamlet)
                                            <option value="{{ $hamlet->name }}" {{ old('hamlet_name') === $hamlet->name ? 'selected' : '' }}>{{ $hamlet->name }}</option>
                                        @endforeach
                                        <option value="Umum / Luar Desa">Umum / Luar Desa</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label for="category" class="form-label">Kategori *</label>
                                    <select id="category" name="category" class="form-select" required>
                                        @foreach (['Infrastruktur & Jalan', 'Pelayanan Administrasi', 'Sosial & Bantuan', 'Lingkungan & Kebersihan', 'Saran & Aspirasi Lainnya'] as $cat)
                                            <option value="{{ $cat }}" {{ old('category') === $cat ? 'selected' : '' }}>{{ $cat }}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label for="phone" class="form-label">No. WhatsApp / HP (Opsional)</label>
                                    <input type="tel" id="phone" name="phone" value="{{ old('phone') }}" class="form-control" placeholder="08xxxxxxxxxx">
                                </div>
                                <div class="col-12">
                                    <label for="subject" class="form-label">Judul Laporan *</label>
                                    <input type="text" id="subject" name="subject" value="{{ old('subject') }}" class="form-control" required>
                                </div>
                                <div class="col-12">
                                    <label for="message" class="form-label">Uraian Pengaduan / Aspirasi *</label>
                                    <textarea id="message" name="message" rows="4" class="form-control" required>{{ old('message') }}</textarea>
                                </div>
                                <div class="col-12">
                                    <button type="submit" class="btn btn-success px-4 py-2">
                                        <i class="bi bi-send-fill me-2"></i>Kirim Pengaduan
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                <div class="col-lg-5">
                    <div class="info-card">
                        <h5 class="fw-bold mb-3">Saluran Pengaduan Langsung</h5>
                        <div class="info-item">
                            <div class="info-icon"><i class="bi bi-building"></i></div>
                            <div class="info-content">
                                <h6>Datang Langsung</h6>
                                <p>Kantor Desa Pagerkidul pada jam pelayanan</p>
                            </div>
                        </div>
                        <div class="info-item mb-0">
                            <div class="info-icon"><i class="bi bi-person-fill"></i></div>
                            <div class="info-content">
                                <h6>Melalui Kepala Dusun</h6>
                                <p>Sampaikan kepada Kepala Dusun di wilayah Anda (<a href="{{ route('hamlets.index') }}">lihat daftar Kasun</a>)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
@endsection

<?php

namespace Database\Seeders;

use App\Models\Hamlet;
use App\Models\Official;
use App\Models\Post;
use App\Models\Potential;
use App\Models\Statistic;
use App\Models\Umkm;
use App\Models\User;
use App\Models\VillageProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * Idempotent: safe to run more than once (uses updateOrCreate).
     *
     * Default admin (change the password after first login!):
     *   email:    admin@pagerkidul.id
     *   password: password
     */
    public function run(): void
    {
        // --- Admin user for the Filament panel (/admin) ---
        // canAccessPanel() requires is_admin = true, so a plain
        // factory user could never log in. Seed a real admin.
        User::updateOrCreate(
            ['email' => 'admin@pagerkidul.id'],
            [
                'name' => 'Admin Desa Pagerkidul',
                'password' => Hash::make('password'),
                'is_admin' => true,
                'email_verified_at' => now(),
            ]
        );

        // --- Village profile (content taken from the static site) ---
        VillageProfile::updateOrCreate(
            ['village_name' => 'Desa Pagerkidul'],
            [
                'description' => 'Desa Pagerkidul merupakan salah satu desa di Kabupaten Pacitan yang terus mengembangkan pelayanan publik berbasis informasi. Website ini menjadi media penyampaian profil desa, statistik kependudukan, transparansi pemerintahan, dan informasi bagi masyarakat.',
                'vision' => 'Mewujudkan Desa Pagerkidul yang maju, mandiri, transparan, sejahtera, dan berbasis teknologi informasi.',
                'missions' => implode("\n", [
                    'Mewujudkan pemerintahan desa yang transparan dan akuntabel.',
                    'Meningkatkan pelayanan publik berbasis digital.',
                    'Mengembangkan potensi desa dan ekonomi masyarakat.',
                    'Menyediakan informasi desa yang terpercaya dan mudah diakses.',
                ]),
                'address' => 'Desa Pagerkidul, Kecamatan Sudimoro, Kabupaten Pacitan, Jawa Timur',
                'phone' => '(0357) 000000',
                'email' => 'pagerkidul.sudimoro@gmail.com',
                'service_hours' => 'Senin–Jumat, 08.00–15.00 WIB',
            ]
        );

        // --- Officials ---
        $officials = [
            ['name' => 'Sunandi', 'position' => 'Kepala Desa', 'sort_order' => 0],
            ['name' => 'Gathot Prawoto', 'position' => 'Sekretaris Desa', 'sort_order' => 1],
            ['name' => 'Sundoyo', 'position' => 'Kaur Keuangan', 'sort_order' => 2],
            ['name' => 'Novi Arikta Dini, S.Pd', 'position' => 'Kaur Perencanaan', 'sort_order' => 3],
            ['name' => 'Sri Wahyuni', 'position' => 'Kasi Pemerintahan', 'sort_order' => 4],
            ['name' => 'Anita Setyawati', 'position' => 'Kaur Umum dan TU', 'sort_order' => 5],
            ['name' => 'Agus Dimyati', 'position' => 'Kasi Pelayanan', 'sort_order' => 6],
            ['name' => 'Jainudin', 'position' => 'Kasi Kesejahteraan Masyarakat', 'sort_order' => 7],
            ['name' => 'Triono', 'position' => 'Kepala Dusun Krajan', 'sort_order' => 8],
            ['name' => 'Ali Imron', 'position' => 'Kepala Dusun Pagergunung', 'sort_order' => 9],
            ['name' => 'Suyanto', 'position' => 'Kepala Dusun Worawari', 'sort_order' => 10],
            ['name' => 'Tuwadi', 'position' => 'Kepala Dusun Nglumpang', 'sort_order' => 11],
            ['name' => 'Suprapto', 'position' => 'Kepala Dusun Gemaharjo', 'sort_order' => 12],
            ['name' => 'Sri Wahyudi', 'position' => 'Staf Desa', 'sort_order' => 13],
            ['name' => 'Budi Prasetianto', 'position' => 'Staf Desa', 'sort_order' => 14],
        ];

        foreach ($officials as $official) {
            Official::updateOrCreate(
                ['name' => $official['name'], 'position' => $official['position']],
                ['sort_order' => $official['sort_order'], 'is_active' => true]
            );
        }

        // --- Statistics (same figures the static statistik page charts) ---
        $statistics = [
            'gender' => [
                ['label' => 'Laki-laki', 'value' => 1635],
                ['label' => 'Perempuan', 'value' => 1605],
            ],
            'education' => [
                ['label' => 'SD', 'value' => 950],
                ['label' => 'SMP', 'value' => 700],
                ['label' => 'SMA', 'value' => 1200],
                ['label' => 'D3/S1', 'value' => 390],
            ],
            'occupation' => [
                ['label' => 'Petani', 'value' => 900],
                ['label' => 'Nelayan', 'value' => 350],
                ['label' => 'UMKM', 'value' => 280],
                ['label' => 'PNS', 'value' => 110],
                ['label' => 'Pelajar', 'value' => 600],
            ],
            'age' => [
                ['label' => '0-14', 'value' => 420],
                ['label' => '15-24', 'value' => 580],
                ['label' => '25-44', 'value' => 1030],
                ['label' => '45-59', 'value' => 720],
                ['label' => '60+', 'value' => 490],
            ],
        ];

        foreach ($statistics as $group => $items) {
            foreach ($items as $i => $item) {
                Statistic::updateOrCreate(
                    ['group' => $group, 'label' => $item['label']],
                    ['value' => $item['value'], 'sort_order' => $i, 'is_active' => true]
                );
            }
        }

        // --- Potentials ---
        $potentials = [
            ['title' => 'Pertanian', 'category' => 'pertanian', 'description' => 'Komoditas utama berupa padi, jagung, dan singkong yang menjadi sumber penghasilan masyarakat.'],
            ['title' => 'Peternakan', 'category' => 'peternakan', 'description' => 'Peternakan kambing dan sapi menjadi salah satu sektor ekonomi unggulan masyarakat desa.'],
            ['title' => 'UMKM', 'category' => 'lainnya', 'description' => 'Berbagai produk olahan pangan dan kerajinan lokal terus dikembangkan oleh masyarakat.'],
            ['title' => 'Wisata Alam', 'category' => 'wisata', 'description' => 'Memiliki panorama alam yang masih asri dan berpotensi menjadi destinasi wisata berbasis desa.'],
        ];

        foreach ($potentials as $i => $potential) {
            Potential::updateOrCreate(
                ['title' => $potential['title']],
                [...$potential, 'sort_order' => $i, 'is_active' => true]
            );
        }

        // --- UMKM ---
        $umkms = [
            [
                'product_name' => 'Keripik Singkong',
                'business_name' => 'UMKM Makmur Jaya',
                'owner_name' => 'Pak Ahmad',
                'category' => 'makanan',
                'hamlet' => 'Krajan',
                'production_type' => 'Rumahan',
                'description' => 'Keripik singkong khas Desa Pagerkidul diproduksi menggunakan singkong lokal pilihan dengan cita rasa gurih dan tanpa bahan pengawet.',
            ],
            [
                'product_name' => 'Jahe Instan',
                'business_name' => 'Kelompok Wanita Tani',
                'owner_name' => 'Ibu Siti',
                'category' => 'minuman',
                'hamlet' => 'Pager',
                'production_type' => 'Kelompok UMKM',
                'description' => 'Minuman herbal berbahan jahe merah, gula aren dan rempah-rempah pilihan yang diproduksi secara higienis oleh masyarakat Desa Pagerkidul.',
            ],
            [
                'product_name' => 'Anyaman Bambu',
                'business_name' => 'UMKM Sumber Rejeki',
                'owner_name' => 'Pak Joko',
                'category' => 'kerajinan',
                'hamlet' => 'Kidul',
                'production_type' => 'Manual',
                'description' => 'Kerajinan bambu berupa tempat tisu, keranjang, besek, dan berbagai produk dekoratif yang dibuat secara manual oleh pengrajin lokal.',
            ],
        ];

        foreach ($umkms as $i => $umkm) {
            Umkm::updateOrCreate(
                ['product_name' => $umkm['product_name']],
                [...$umkm, 'sort_order' => $i, 'is_active' => true]
            );
        }

        // --- Hamlets (5 Dusun Resmi Desa Pagerkidul) ---
        $hamlets = [
            ['code' => 'Dusun 01', 'name' => 'Dusun Krajan', 'head_name' => 'Triono', 'head_photo' => 'assets/images/perangkat-triono.jpg', 'sort_order' => 1],
            ['code' => 'Dusun 02', 'name' => 'Dusun Pagergunung', 'head_name' => 'Ali Imron', 'head_photo' => 'assets/images/perangkat-ali-imron.jpg', 'sort_order' => 2],
            ['code' => 'Dusun 03', 'name' => 'Dusun Worawari', 'head_name' => 'Suyanto', 'head_photo' => 'assets/images/perangkat-suyanto.jpg', 'sort_order' => 3],
            ['code' => 'Dusun 04', 'name' => 'Dusun Nglumpang', 'head_name' => 'Tuwadi', 'head_photo' => 'assets/images/perangkat-tuwadi.jpg', 'sort_order' => 4],
            ['code' => 'Dusun 05', 'name' => 'Dusun Gemaharjo', 'head_name' => 'Suprapto', 'head_photo' => 'assets/images/perangkat-suprapto.jpg', 'sort_order' => 5],
        ];

        foreach ($hamlets as $hamlet) {
            Hamlet::updateOrCreate(
                ['code' => $hamlet['code']],
                [
                    ...$hamlet,
                    'description' => 'Profil batas wilayah, fasilitas umum, dan potensi spesifik ' . $hamlet['name'] . ' akan ditampilkan setelah data resmi dari Pemerintah Desa selesai dihimpun.',
                    'is_active' => true,
                ]
            );
        }

        // --- Posts (Berita & Pengumuman Awal) ---
        $posts = [
            [
                'slug' => 'peluncuran-website-resmi-desa-pagerkidul',
                'title' => 'Peluncuran Website Resmi Pemerintah Desa Pagerkidul',
                'category' => 'pengumuman',
                'excerpt' => 'Pemerintah Desa Pagerkidul menghadirkan portal resmi digital sebagai pusat informasi profil desa, transparansi data kependudukan, pembagian wilayah 5 dusun, layanan publik, dan promosi UMKM warga.',
                'body' => 'Pemerintah Desa Pagerkidul, Kecamatan Sudimoro, Kabupaten Pacitan resmi meluncurkan portal website desa sebagai sarana keterbukaan informasi publik dan peningkatan layanan bagi seluruh warga. Melalui portal ini, warga dapat memeriksa persyaratan pengurusan surat administrasi, menyampaikan pengaduan/aspirasi secara daring, memantau data statistik kependudukan, mengenal struktur perangkat desa dan 5 dusun, serta mempromosikan produk UMKM unggulan lokal.',
                'cover_image' => 'assets/images/desa.jpg',
                'published_at' => now(),
                'is_published' => true,
            ],
            [
                'slug' => 'jadwal-pelayanan-administrasi-kantor-desa-pagerkidul',
                'title' => 'Jadwal Pelayanan Administrasi Kantor Desa Pagerkidul',
                'category' => 'layanan',
                'excerpt' => 'Pelayanan administrasi surat-menyurat warga (Domisili, SKU, SKTM, Pengantar KTP/KK) dibuka setiap Senin hingga Jumat pukul 08.00–15.00 WIB di Kantor Desa Pagerkidul.',
                'body' => 'Warga Desa Pagerkidul dapat mengurus surat keterangan domisili, surat keterangan usaha (SKU), surat keterangan tidak mampu (SKTM), serta surat pengantar KTP/KK setiap hari Senin sampai Jumat pukul 08.00–15.00 WIB di Kantor Desa Pagerkidul dengan membawa KTP, KK, dan surat pengantar RT/RW setempat.',
                'cover_image' => 'assets/images/slide-musdes.jpg',
                'published_at' => now()->subDay(),
                'is_published' => true,
            ],
        ];

        foreach ($posts as $post) {
            Post::updateOrCreate(['slug' => $post['slug']], $post);
        }
    }
}

# Backoffice Masjid Nurul Iman

Buka `/backoffice`. Tanpa konfigurasi Supabase, editor tampilan berjalan sebagai demo lokal. Data panitia dan pembuatan akun memerlukan Supabase serta login; keduanya tidak dibuka melalui mode lokal.

## Periode zakat dan qurban per tahun

### Zakat fitrah dan zakat mal

Di **Kontrol zakat**, pilih **Zakat fitrah · Kantong** atau **Zakat mal · Rupiah**. Fitrah memakai jumlah kantong; zakat mal memakai nominal uang bulat dengan pemisah ribuan Indonesia, misalnya **Rp 1.500.000**. Saldo masuk, dana di masjid, dana dibawa tim, dan penyerahan uang dihitung terpisah dari kantong. Setiap pencatatan mengikuti periode yang dipilih.

Untuk mengaktifkan pencatatan uang, jalankan seluruh `supabase/setup-all.sql` terbaru melalui SQL Editor. Jika seluruh migrasi periode sebelumnya sudah terpasang, cukup jalankan [supabase/zakat-mal-cash.sql](./supabase/zakat-mal-cash.sql). Panel zakat mal menyediakan **Salin SQL aktivasi** bila tabel uang belum tersedia. SQL ini belum dijalankan otomatis ke Supabase online.

Catat uang masuk, alokasikan nominal kepada tim/petugas, lalu konfirmasi nominal diterima penerima. Sisa alokasi otomatis berkurang; **Tutup / kembalikan sisa dana** mengembalikan dana yang belum disalurkan ke saldo masjid. Admin anggota memilih **Zakat mal · Rupiah** pada pengantaran zakat untuk mencatat uang, memakai penugasan tim yang sama. Konfirmasi ganda dengan ID permintaan yang sama tidak mengurangi saldo dua kali.

Profil penerima zakat dipakai bersama oleh fitrah dan mal, tetapi rencana serta hasil penerimaannya terpisah: kantong fitrah dan nominal mal. Pada impor Excel mode mal, nama/status/alamat/catatan tetap didukung; kolom kantong diabaikan. Nominal rencana dapat diisi atau diedit pada daftar penerima setelah impor. Menyalin penerima ke tahun baru membawa kedua rencana, tanpa membawa saldo atau riwayat penyerahan.

Catatan mal lama yang memakai kantong tetap tersimpan di **Zakat mal → Penerimaan & saldo → Catatan mal lama dalam kantong**. Catatan tersebut hanya sebagai arsip dan tidak dikonversi menjadi rupiah. Pencatatan mal baru melalui jalur kantong ditolak oleh database. Halaman publik hanya menampilkan total fitrah dan mal secara terpisah, tanpa profil penerima atau pemberi.

Pengujian transaksi dan batas akses uang: `node scripts/test-zakat-mal-cash.mjs`.

### Mengelola tahun program

Aktifkan sekali melalui **Kontrol zakat / Kontrol qurban → Salin SQL aktivasi → Buka SQL Editor → Run → Periksa lagi**. Tombol menyalin seluruh `supabase/setup-all.sql` terbaru beserta dependensinya. Untuk database yang telah memasang semua fitur sebelumnya, cukup jalankan [supabase/aid-periods.sql](./supabase/aid-periods.sql). Migrasi ini belum dijalankan otomatis ke proyek online; secret key Data API bukan koneksi PostgreSQL untuk menjalankan SQL.

Data lama tetap utuh dalam **Arsip data lama zakat/qurban**, tanpa menebak tahun dari tanggal input. Jika semua data dalam arsip tersebut berasal dari tahun yang sama, gunakan **Tentukan tahun data lama**. Bila arsip berisi gabungan beberapa tahun, biarkan label arsip lama; penentuan tahun berlaku pada seluruh arsip, bukan memecah catatannya.

Bar periode menampilkan pilihan tahun dan **Periode baru**. Tindakan **Tentukan tahun data lama**, **Salin penerima dari arsip**, **Aktifkan periode ini**, dan **Muat ulang data** tersedia melalui tombol tiga titik (**Opsi periode**).

1. Klik **Periode baru**, isi tahun, lalu **Buat & aktifkan periode**. Nama otomatis menjadi **Zakat Ramadan 2027** atau **Qurban 2027**. Setiap program memiliki satu periode aktif sendiri.
2. Stok, penerima, alokasi, pengantaran, dan jumlah sudah diterima dimulai dari nol pada periode baru. Tahun sebelumnya tersimpan sebagai arsip dan dapat dipilih melalui **Periode yang ditampilkan**.
3. Jika diperlukan, pilih **Salin penerima dari arsip** pada periode aktif. Hanya profil, status zakat, catatan, dan rencana jumlah kantong penerima aktif yang disalin. Stok maupun penyerahan tidak ikut disalin, ID penerima baru dibuat, dan duplikat nama/alamat pada periode tujuan dilewati.
4. Arsip dapat dilihat tetapi tidak diubah. Untuk koreksi, pilih arsip lalu **Aktifkan periode ini**. Periode aktif sebelumnya menjadi arsip tanpa penghapusan; kembalikan periode berjalan setelah koreksi selesai. Anggota otomatis mengikuti periode yang sedang aktif, jadi lakukan koreksi saat tidak ada pengantaran berjalan.

Tim, petugas, dan penugasan akun tetap dapat digunakan lintas tahun, sedangkan bawaan serta sisa kantong tim dihitung khusus periode aktif. Form anggota yang masih menunjuk periode lama ditolak oleh database jika periode berubah. Halaman publik menampilkan ringkasan periode aktif dan menyediakan pilihan ringkasan arsip tanpa membuka nama, alamat, atau profil penerima.

Jalankan `npm.cmd run supabase:check` untuk memeriksa kesiapan tanpa mengubah data. Pengujian lokal tersedia melalui `node scripts/test-aid-periods.mjs` dan `node scripts/test-period-setup-api.mjs`.

## Akun username tanpa email dan super admin tambahan

Masuk sebagai super admin, buka **Akun admin**, lalu isi **Nama pengurus**, **Username**, **Peran akun**, dan **Kata sandi awal** minimal 12 karakter. **Email kontak** opsional; akun baru masuk memakai username dan kata sandi. Username 3–32 karakter, tanpa spasi, memakai huruf/angka/titik/garis bawah/tanda hubung; huruf besar dan kecil dianggap sama.

Pilih **Admin anggota** untuk pengantaran zakat/qurban saja, atau **Super admin** untuk pengelolaan website, publikasi, akun, serta seluruh data panitia. Super admin yang sudah aktif dapat membuat super admin tambahan langsung di backoffice. Akun lama tetap masuk menggunakan email dan kata sandinya, tanpa perlu dipindahkan.

Jika pengurus lupa kata sandi, super admin dapat memilih **Atur kata sandi** pada baris akun, mengisi kata sandi baru dua kali, lalu menyimpan. Kata sandi lama tidak dibaca atau ditampilkan. Email kontak tidak dipakai untuk login atau pemulihan otomatis akun username. Tombol aktif/nonaktif berlaku untuk admin anggota; akun super admin dan akun sendiri dilindungi dari tindakan nonaktif pada formulir ini.

Implementasi menyimpan identitas username sebagai alamat internal `username@accounts.masjid-nurul-iman.invalid` di Supabase Auth, dibuat melalui Admin API dengan konfirmasi otomatis. Alamat ini bukan kotak email dan tidak dipakai untuk mengirim pesan; pengguna hanya mengisi username. Email kontak disimpan pada kolom `cms_admins.email` yang sudah tersedia. Hak akses tetap mengikuti keanggotaan aktif dan role pada `cms_admins`, bukan metadata yang dapat diubah pengguna. Tidak ada tabel atau migrasi SQL baru.

Pembuatan akun, pembacaan daftar login, dan reset kata sandi memerlukan `SUPABASE_SECRET_KEY` di server serta sesi super admin yang valid. Dokumentasi: [createUser](https://supabase.com/docs/reference/javascript/auth-admin-createuser), [updateUserById](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid).

## Admin anggota khusus pengantaran

**Aktivasi untuk proyek yang sudah berjalan:** jalankan seluruh [supabase/member-delivery-access.sql](./supabase/member-delivery-access.sql) satu kali melalui SQL Editor Supabase. Skrip mempertahankan akun, stok, penerima, dan riwayat yang ada. Untuk proyek baru, skrip ini sudah disertakan dalam `setup-all.sql`, diikuti migrasi periode tahunan. `SUPABASE_SECRET_KEY` Data API tidak dapat menjalankan migrasi SQL; skrip belum diterapkan otomatis ke proyek online oleh editor kode.

1. Sebagai super admin, siapkan tim, petugas, penerima, serta alokasi kantong melalui Kontrol zakat/qurban.
2. Buka **Akun admin → Penugasan tim untuk admin anggota**. Pilih satu tim pada akun anggota, lalu **Simpan penugasan tim**. Pilih **Belum ditugaskan** untuk mencabut penugasan. Bila fungsi belum aktif, gunakan **Salin SQL aktivasi → Buka SQL Editor**, jalankan, kemudian **Periksa lagi**. Akun lama yang masih memiliki beberapa tim perlu ditetapkan menjadi satu tim sebelum dapat mencatat pengantaran.
3. Anggota masuk ke backoffice atau tautan kontrol zakat/qurban. Tim otomatis mengikuti penugasan akun tanpa pilihan tim lagi. Ketik nama atau alamat penerima, pilih dari saran penerima terdaftar, lalu ketik jumlah kantong bulat positif dan catatan opsional. Jumlah tidak diisi otomatis. Halaman juga menampilkan ringkasan bawaan dan riwayat tim. Anggota tidak mengelola stok, profil penerima, tim, alokasi, impor, atau foto rumah.

   Menu **Pengantaran zakat** dan **Pengantaran qurban** menuju halaman masing-masing, dengan ringkasan dan riwayat terpisah. Bagian atas menampilkan username (atau nama akun lama) serta nama tim yang ditetapkan super admin. Kartu progres menggunakan jumlah penyerahan yang benar-benar tersimpan.
4. Contoh: 82 kantong dibawa, 12 diterima warga → **70 belum tersalurkan**, **12 sudah tersalurkan**. Data diperbarui setelah simpan, setiap 10 detik saat halaman aktif, dan saat jendela kembali difokuskan. Kantong yang dikembalikan oleh super admin tidak lagi dihitung sebagai bawaan tim.

Penyerahan menggunakan stok alokasi tim yang sudah ada; zakat dan qurban tetap terpisah, kantong daging qurban dihitung global. Database memeriksa akun aktif, tim yang ditugaskan, program penerima, sisa bawaan, serta sisa rencana penerima jika ditentukan. Konfirmasi yang dikirim ulang dengan ID yang sama tidak mengurangi stok dua kali. Seluruh pencatatan satu penyerahan dibatalkan bila kantong tidak mencukupi.

Pembatasan diterapkan pada RLS, RPC lama, RPC pengantaran baru, dan API penghapusan penerima. Anggota menerima data minimum melalui RPC khusus; tabel pengelolaan tetap hanya dapat diakses super admin. `npm.cmd run supabase:check` juga memeriksa keberadaan fitur pengantaran ini.

## Mengedit seluruh beranda dan navbar

Tautan bagian tengah banner diatur melalui **Beranda & navbar → Banner & slide → pilih slide → Tautan ketika banner diklik**. Isi path seperti `/kegiatan` atau URL HTTPS, kemudian simpan/terbitkan. Kosongkan untuk menonaktifkan tautan pada slide tersebut. Slide lama yang belum mempunyai pengaturan tautan diarahkan ke `/kegiatan`. Area sisi kiri/kanan banner mengganti slide tanpa ikon panah, sedangkan tombol jadwal salat, kegiatan, dan kartu countdown tetap terpisah dari tautan banner.

Untuk mengganti latar halaman, buka **Isi submenu → pilih halaman → Latar belakang**, lalu pilih bagian yang ingin diubah. Unggah/pilih gambar, atur potongan, posisi horizontal/vertikal, dan lapisan penutup pada bagian yang menyediakannya. **Terapkan ke halaman** untuk melihat hasil, lalu **Simpan draf** atau **Terbitkan**. Gambar latar juga dapat dipilih dengan mengeklik ruang kosong bagian tersebut di pratinjau; teks dan tautan tetap memiliki editor masing-masing. Bagian yang awalnya polos tetap memakai desain bawaan sampai gambar dipasang. Untuk mengembalikannya, hapus gambar latar bagian itu. Pengaturan disimpan dalam dokumen CMS yang sama; tidak memerlukan migrasi SQL baru.

Masuk sebagai super admin, pilih **Beranda & navbar**. Pilih teks, foto, ikon, atau tautan langsung di pratinjau website, ubah pada panel yang muncul, kemudian klik **Terapkan ke halaman**. Ini baru mengubah draf, bukan halaman publik. Isi beranda juga tersedia melalui **Isi submenu → Beranda**.

Pada layar laptop/desktop, pengaturan dan kolom edit berada di kiri; pratinjau langsung yang diperkecil berada di kanan dan tetap terlihat ketika pengaturan digulir. Tombol desktop/ponsel mengganti ukuran simulasi, sedangkan **Perbesar** membuka editor layar penuh. Pada layar kecil, pratinjau dan pengaturan ditumpuk agar tetap mudah dibaca.

- **Navbar & menu**: nama dan tujuan menu/tombol, urutan dan visibilitas menu serta submenu, tinggi navbar desktop/ponsel, ukuran logo, dan jarak antar menu. Submenu tetap mendukung hover desktop dan sentuhan ponsel; hanya satu kelompok terbuka sekaligus.
- **Banner & slide**: tambah/hapus/urutkan slide, ganti cover, geser posisi gambar, ubah teks, mode poster tanpa teks atau lapisan, ukuran tulisan, jarak antarbaris, kekuatan lapisan, durasi animasi, autoplay, serta tombol. Menu **Banner utama** membuka editor yang sama pada tab ini.
  Pilih slide, lalu **Desktop** atau **Mobile** untuk mengatur gambarnya secara terpisah. Desktop disarankan **1.920 × 800 px**, sedangkan banner mobile selalu **1:1** dengan saran gambar **1.080 × 1.080 px**. Gambar dari laptop boleh berbeda rasio; gunakan geser dan zoom pada editor potongan. Posisi gambar dan mode poster mobile dapat diatur sendiri, termasuk lapisan penutup saat teks ditampilkan. Pratinjau kanan otomatis mengikuti versi yang dipilih. **Penuhi persegi** mengisi area dengan potongan tepi; **Gambar utuh** menjaga seluruh gambar terlihat dan dapat menyisakan ruang kosong. Tanpa gambar mobile, slide memakai gambar desktop. Teks, tautan tujuan, tombol, dan urutan slide tetap dipakai bersama. Simpan draf lalu terbitkan; fitur ini tidak memerlukan migrasi SQL.
- **Countdown**: tampil/sembunyi kartu kanan, posisi rata bawah dengan tombol kiri atau jarak tersendiri dari bawah banner, serta jenis hitungan **Salat berikutnya (otomatis)** atau **Acara / jadwal sendiri**. Untuk acara, isi nama, tanggal/jam **WIB (UTC+7)**, dan tulisan setelah waktunya tercapai. Tanggal selalu ditafsirkan sebagai WIB, mengikuti zona waktu tersebut meskipun pengunjung berada di zona lain. Hitungan acara menampilkan hari dan jam, berhenti di nol setelah waktunya lewat. Mode salat menggunakan jadwal hari berikutnya setelah Isya. Pada ponsel, tombol dan countdown tetap ditumpuk agar banner terlihat jelas. Pengaturan langsung tampak di pratinjau; simpan draf lalu terbitkan untuk mengubah halaman publik. Tidak memerlukan migrasi SQL.
- **Jarak & susunan**: jarak antarbagian desktop/ponsel, lebar isi, jarak kartu dan baris teks, urutan dan tampil/sembunyi setiap bagian.
- **Foto donasi**: ganti, tambah/hapus, dan urutkan foto bergantian di samping ajakan donasi. Foto dari laptop tetap memakai editor geser/zoom dan keterangan ukuran.
- **Edit isi beranda**: layanan, ajakan donasi, kabar kegiatan, testimoni, footer, serta judul/keterangan jadwal dan kalender. **Tambah bagian** menambahkan teks, gambar, tabel, kartu, atau tombol di akhir isi beranda. Jadwal salat dan tanggal kalender tetap dihitung otomatis; daftar hari besar dapat dikelola melalui **Hari besar kalender**.

Slide berhenti otomatis di editor agar bagian yang dipilih tidak berpindah. Gunakan titik slide atau tab slide untuk memilih gambar yang ingin diubah. Periksa hasil melalui tampilan desktop dan ponsel, klik **Simpan draf**, lalu **Terbitkan** untuk menampilkan hasilnya di website publik. Font dan palet warna tersedia di **Warna & tipografi**, logo/nama di **Identitas masjid**.

Pengaturan memakai dokumen CMS yang sama (`home.appearance`, `home.navigation`, `home.slides`, `home.givingPhotos`, serta `pageCopy["/"]`), sehingga tersimpan di Supabase melalui alur draf/publikasi yang sudah tersedia. Dokumen lama otomatis mendapatkan nilai bawaan; tidak perlu migrasi SQL baru.

## Mengedit teks berjalan di navbar utama

Masuk sebagai super admin, pilih **Teks berjalan** pada menu kiri (di bawah **Banner utama**). Ubah isi pesan dan sumber kutipan, tambah/hapus atau urutkan pesan, atur tampil/sembunyi, dan durasi satu putaran. Durasi lebih besar berarti gerakan lebih pelan.

Bagian **Countdown** mengatur judul, tanggal dan jam tujuan dalam **WIB (GMT+7)**, catatan, serta pesan setelah waktu tujuan tercapai. Pratinjau langsung tersedia pada editor. Klik **Simpan draf** untuk menyimpan pekerjaan atau **Terbitkan** untuk mengubah tampilan publik.

Pengaturan disimpan bersama dokumen CMS (`home.ticker`), mengikuti draf, publikasi, ekspor/impor, serta riwayat versi. Dokumen lama otomatis mendapatkan pengaturan bawaan. Tidak perlu migrasi SQL baru.

## Jika belum memiliki proyek Supabase

1. Masuk ke https://supabase.com/dashboard dengan akun Anda, lalu pilih **New project**. Jika diminta membuat organization, pilih paket **Free**.
2. Gunakan nama proyek `masjid-nurul-iman`. Untuk wilayah, pilih **APAC / Southeast Asia (Singapore)** jika tersedia. Buat kata sandi database dan simpan sendiri.
3. Klik **Create new project** dan tunggu proyek siap.
4. Sebelum mengaktifkan koneksi cloud, ekspor draf lokal dari **Backoffice → Integrasi Supabase → Ekspor draf JSON**, supaya logo/konten yang sudah diedit bisa dipindahkan.
5. Buka **SQL Editor** di proyek baru. Salin seluruh [supabase/setup-all.sql](./supabase/setup-all.sql) dan jalankan. File ini menggabungkan skema CMS, backoffice, dan impor Excel penerima zakat, sehingga cukup satu kali penyalinan.
6. Buat akun pemilik melalui **Authentication → Users → Add user** dan aktifkan konfirmasi email. Buka [supabase/bootstrap-owner.sql](./supabase/bootstrap-owner.sql), ganti `GANTI_EMAIL_PEMILIK` dengan email akun tersebut, kemudian jalankan di SQL Editor.
7. Buka **Connect** untuk menyalin Project URL dan Publishable key, lalu cari Secret key pada **Settings → API Keys**. Isi langsung ke `.env.local` di folder utama proyek; jangan menaruh secret key dalam chat atau variabel `NEXT_PUBLIC_*`.
8. Jalankan `npm.cmd run supabase:check`. Pemeriksaan ini hanya membaca konfigurasi, tabel, akun, dan Storage; tidak mengubah data atau mencetak key.
9. Setelah pemeriksaan siap, mulai ulang server Next.js dan buka `/backoffice`. Masuk sebagai pemilik, impor draf yang sudah diekspor, simpan, unggah ulang gambar lokal bila diperlukan, lalu terbitkan.

File `.env.local` disiapkan kosong agar mode lokal tetap berfungsi sebelum konfigurasi nyata tersedia. File tersebut diabaikan Git. Secret key diperlukan untuk membuat akun admin anggota; tidak digunakan oleh browser.

Jika SQL Editor menampilkan `syntax error at or near "tstrap"`, ada potongan catatan yang tersalin sebagai perintah SQL. Buka query baru yang kosong dan salin ulang **seluruh isi** `supabase/setup-all.sql`; jangan menyertakan teks panduan atau tanda pagar kode Markdown. Jalankan `bootstrap-owner.sql` pada query terpisah setelah migrasi berhasil dan akun pemilik sudah dibuat. Skrip migrasi dapat dijalankan ulang tanpa menghapus data.

Jika pemeriksaan peran gagal dengan `42501` / `permission denied for table cms_admins`, jalankan [supabase/fix-service-role-access.sql](./supabase/fix-service-role-access.sql) di SQL Editor, lalu ulangi `npm.cmd run supabase:check`. Perbaikan ini memberi izin baca, tambah, dan ubah khusus kepada `service_role` yang dipakai server untuk mengelola akun. Jika setelahnya muncul `Belum ada super admin`, buat akun pemilik di Authentication dan jalankan `bootstrap-owner.sql`. Izin server dan peran pemilik adalah dua pemeriksaan berbeda.

Sumber resmi: [API keys dan menu Connect](https://supabase.com/docs/guides/getting-started/api-keys), [wilayah tersedia](https://supabase.com/docs/guides/platform/regions), [paket Free](https://supabase.com/pricing).

## Impor Excel penerima zakat

Untuk proyek Supabase yang sudah terpasang, jalankan **seluruh isi versi terbaru** [supabase/zakat-recipient-import.sql](./supabase/zakat-recipient-import.sql) di SQL Editor, lalu muat ulang backoffice. Jalankan ulang juga jika sebelumnya sudah memasang impor: versi ini menambahkan rencana jumlah kantong dan tidak lagi mewajibkan nomor penerima. Instalasi baru melalui `setup-all.sql` sudah menyertakannya. Migrasi tidak menghapus penerima, foto, atau penyaluran lama.

Jika belum aktif, backoffice sekarang menampilkan panel **Aktifkan penyimpanan impor zakat**. Sebagai super admin, klik **Salin SQL aktivasi**, kemudian **Buka SQL Editor Supabase**, tempel pada query baru, dan klik **Run**. Kembali ke backoffice lalu klik **Periksa lagi**. File Excel dan koreksi pada pratinjau tetap tersedia; tombol impor aktif setelah kolom dan fungsi terdeteksi. Admin anggota melihat petunjuk menghubungi super admin. Pemeriksaan menggunakan query kolom dengan `LIMIT 0` dan daftar impor kosong yang ditolak sebelum ada perubahan. Tidak ada data penerima yang diambil atau ditambahkan. Pemeriksaan tidak bergantung pada endpoint OpenAPI yang memerlukan secret key. Tombol aktivasi tetap tersedia jika sebagian pemeriksaan gagal.

Project URL, publishable key, dan secret key Data API tidak memberikan akses menjalankan perintah migrasi SQL. Aktivasi dilakukan melalui SQL Editor pemilik proyek, atau koneksi Supabase yang memiliki izin migrasi. Jangan memberikan kata sandi database kepada admin anggota. Skrip juga memuat ulang schema cache Data API setelah selesai.

1. Masuk sebagai super admin atau admin aktif. Buka **Kontrol zakat → Data penerima → Unduh template Excel**.
2. Isi lembar **Penerima Zakat**, mulai baris 2. Kolom wajib hanya `nama penerima | status | alamat`. Kolom `jumlah kantong` dan `catatan` opsional; jika kosong atau tidak ada, impor tetap bisa dilakukan. Kolom `no` pada file lama diabaikan. Simpan sebagai **.xlsx** (bukan .xls), maksimal 5 MB dan 1.000 baris per impor.
3. Status yang diterima: **Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin, Fisabilillah, Ibnu Sabil**. Variasi seperti `muallaf` dan `fi sabilillah` dikenali otomatis. Rujukan: QS At-Taubah: 60 dan [BAZNAS](https://baznas.go.id/artikel-show/Siapa-Saja-yang-Berhak-Menerima-Zakat:-Mengenal-8-Asnaf/2562). Panitia tetap memverifikasi kelayakan penerima.
4. Unggah file, pilih lembar bila diperlukan, lalu periksa pratinjau. **Alamat lengkap, status, jumlah kantong, dan catatan dapat diedit langsung** sebelum disimpan. Pemeriksaan duplikat ikut diperbarui ketika alamat berubah. Untuk kesalahan nama, perbaiki Excel dan unggah ulang.
5. Klik **Impor … penerima**. Baris yang memiliki nama dan alamat sama dengan penerima zakat terdaftar (termasuk nonaktif), atau duplikat dalam file, dilewati. Nama yang sama dengan alamat berbeda diperlakukan sebagai penerima berbeda; periksa koreksi alamat dengan saksama. Untuk memperbarui penerima lama, gunakan **Edit** pada daftar, bukan impor.

Seluruh baris baru yang valid disimpan dalam satu transaksi; kegagalan satu baris membatalkan impor tersebut. Formulir zakat hanya mewajibkan nama, status, dan alamat; catatan serta jumlah kantong boleh kosong. **Jumlah kantong adalah rencana pembagian**, bukan jumlah yang sudah diserahkan. Stok dan ringkasan penyaluran baru berubah melalui pencatatan alokasi/penyerahan. Data penerima tetap privat dengan izin anggota aktif; file Excel dibaca di browser dan berkas aslinya tidak diunggah ke Storage. Fitur ini hanya pada kontrol zakat, tidak mencampur penerima qurban.

Template: [public/templates/penerima-zakat.xlsx](./public/templates/penerima-zakat.xlsx). Untuk membuat ulang template: `node scripts/generate-zakat-template.mjs`.

### Mengelola daftar penerima zakat

- **Edit** membuka input langsung pada baris penerima. Ubah nama, alamat, status, catatan, atau rencana jumlah kantong, lalu **Simpan** atau **Batal**. Formulir tambah penerima di atas tetap terpisah.
- **Sudah diterima** dijumlahkan dari catatan penyerahan anggota, bukan diisi manual. Halaman yang terlihat memuat ulang data setiap 10 detik dan ketika kembali aktif. Catatan penyerahan yang baru disimpan juga langsung memuat ulang ringkasan.
- Jika jumlah diterima masih kurang dari rencana, statusnya **Terkirim sebagian**. Setelah memenuhi rencana, tampil hijau **Terkirim lengkap**. Tanpa rencana jumlah kantong, pengiriman yang sudah tercatat diberi label hijau **Sudah diterima**.
- **Hapus penerima** memerlukan konfirmasi pada baris tersebut. Pengurus aktif dapat menghapus penerima yang belum mempunyai riwayat penyaluran. Database menolak penghapusan penerima yang sudah dirujuk penyerahan, termasuk penyerahan yang masuk bersamaan; gunakan **Nonaktifkan** agar riwayat, stok, dan laporan tetap utuh.
- Penghapusan dilakukan melalui endpoint server yang memverifikasi sesi dan peran pengurus. Endpoint menggunakan secret key server yang sudah dikonfigurasi; tidak menambahkan izin DELETE untuk pengunjung atau browser admin dan tidak memerlukan migrasi tambahan.

## Kontrol qurban: penerima dan stok kantong gabungan

Untuk mengaktifkan fitur baru pada proyek yang sudah ada, jalankan seluruh [supabase/qurban-management.sql](./supabase/qurban-management.sql) di SQL Editor. Bisa juga melalui **Kontrol qurban → Salin SQL aktivasi → Buka SQL Editor Supabase → Run → Periksa lagi**. Instalasi baru lewat `setup-all.sql` sudah mencakup migrasi ini. Proses dapat diulang, tanpa menghapus catatan hewan atau penyaluran lama.

1. **Penerimaan hewan:** pilih sapi atau kambing, nama pemberi, dan jumlah ekor. Catat masing-masing jenis secara terpisah. Pencatatan hewan belum menambah stok kantong.
2. **Hasil kemasan:** masukkan jumlah kantong baru yang sudah siap dibagikan pada **Tambahkan kantong ke stok global**. Daging sapi dan kambing diperlakukan sebagai satu persediaan kantong gabungan. Jumlah ini bukan hasil perkalian otomatis dari jumlah hewan.
3. **Data penerima:** sama seperti zakat, tetapi **tanpa status/asnaf**. Wajib nama dan alamat; rencana jumlah kantong serta catatan opsional. Edit langsung di tabel, ikon aktif/nonaktif, hapus dengan konfirmasi, dan indikator hijau penerimaan tersedia juga di qurban. Penerima dengan riwayat tetap dilindungi dari penghapusan.
4. **Impor Excel:** template [penerima-qurban.xlsx](./public/templates/penerima-qurban.xlsx), kolom wajib `nama penerima | alamat`, opsional `jumlah kantong | catatan`. Pratinjau memungkinkan koreksi alamat dan kantong. Pemeriksaan duplikat hanya membandingkan penerima qurban.
5. **Penyaluran:** pilih tim, petugas, dan jumlah kantong global. Tidak perlu memilih sapi atau kambing. Setelah anggota mencatat penyerahan, jumlah diterima serta ringkasan stok diperbarui; penerima yang jatahnya lengkap ditandai hijau. Menutup alokasi mengembalikan kantong yang belum diserahkan ke stok global.

Kantong yang dulu dicatat pada penerimaan sapi/kambing tetap masuk stok global. Sistem dapat memakai beberapa sumber persediaan dalam satu alokasi tim dan menampilkannya sebagai satu kegiatan. Catatan penyerahan gabungan juga tampil sekali di riwayat. Stok zakat tetap terpisah. Validasi dan penguncian transaksi pada database mencegah alokasi berlebih dan penyimpanan sebagian ketika stok tidak cukup.

Template dapat dibuat ulang melalui `node scripts/generate-qurban-template.mjs`.

## Daftar hak akses

| Pengguna | Hak akses |
| --- | --- |
| Super admin | Identitas, tema, banner, seluruh submenu, media, draf/publikasi, akun anggota, serta seluruh pencatatan zakat dan qurban |
| Admin anggota | Pengantaran saja: tim yang ditugaskan, nama/alamat penerima, jumlah diserahkan, catatan opsional, sisa bawaan dan riwayat tim |
| Pengunjung | Halaman yang diterbitkan dan ringkasan jumlah penyaluran; tidak mendapat profil, alamat, foto rumah, atau identitas pengantar |

Akun login tanpa keanggotaan aktif tidak memperoleh akses. Admin anggota tidak dapat menerbitkan konten atau membuat akun. Pembatasan dijalankan oleh RLS dan fungsi database, bukan hanya menyembunyikan menu.

## Memasang Supabase

1. Buat proyek di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor**, jalankan seluruh `supabase/setup-all.sql`. Skrip dapat dijalankan ulang tanpa menghapus tabel atau data lama.
3. Buat akun pemilik di **Authentication → Users → Add user** dan pastikan email terkonfirmasi. Salin UUID akun.
4. Berikan peran pemilik melalui SQL berikut. Ini hanya untuk bootstrap super admin pertama.

```sql
insert into public.cms_admins (user_id, role, active, display_name, email)
values ('GANTI_UUID_PEMILIK', 'super_admin', true, 'Pemilik Masjid', 'email-pemilik@contoh.id')
on conflict (user_id) do update
set role = 'super_admin', active = true,
    display_name = excluded.display_name, email = excluded.email;
```

**Upgrade dari CMS sebelumnya:** baris admin lama menjadi admin anggota; tidak otomatis diangkat menjadi super admin. Jalankan SQL bootstrap di atas untuk akun pemilik yang benar. Draf CMS lama tetap dapat dibaca dan halaman yang belum terdaftar ditambahkan saat dimuat.

5. Salin `.env.example` ke `.env.local`, isi konfigurasi berikut dari proyek Anda:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
```

Untuk proyek lama, `NEXT_PUBLIC_SUPABASE_ANON_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` didukung sebagai alternatif. **Secret/service-role key hanya di server, tanpa awalan NEXT_PUBLIC.** Server memeriksa token dan keanggotaan super admin sebelum memakai key itu untuk membuat/mengelola akun. Jangan menaruh key di konten CMS atau mengirimkannya lewat chat.

6. Mulai ulang `npm.cmd run dev`. Pada hosting, pasang variabel yang sama lalu build/deploy ulang. Variabel `NEXT_PUBLIC_*` masuk ke bundle saat build.
7. Login di `/backoffice` menggunakan akun pemilik.
8. Buka **Akun admin** untuk membuat akun dengan nama, username, peran Admin anggota / Super admin, serta kata sandi awal minimal 12 karakter. Email kontak opsional. Super admin dapat mengatur ulang kata sandi pengurus dan mengaktifkan/nonaktifkan akun admin anggota.

## Laporan infak Jumat dan kas mingguan

Buka **Isi submenu → Transparansi & laporan**. Pada pratinjau, pilih **Infak Jumat mingguan**, pilih tahun dan bulan, lalu **Buat laporan Jumat bulan ini**. Kalender menyiapkan empat atau lima Jumat sesuai tanggal sebenarnya. Laporan program bulanan tetap tersedia pada pilihan **Program bulanan**.

Isi **Saldo awal bulan**, pilih **Jumat 1, 2, 3, ...**, lalu catat **Infak Jumat diterima**, **Pemasukan lain**, rincian **Pengeluaran**, dan catatan bila diperlukan. Nominal memakai rupiah bulat dengan pemisah ribuan. Saldo akhir dihitung otomatis dari saldo awal + infak + pemasukan lain − pengeluaran; saldo tersebut menjadi saldo awal Jumat berikutnya pada bulan yang sama. Pengeluaran yang melebihi kas atau tidak memiliki keterangan ditolak.

Aktifkan **Tampilkan laporan Jumat ini** untuk catatan yang sudah siap, tekan **Terapkan ke halaman**, lalu **Simpan draf / Terbitkan** melalui bar atas. Pratinjau menampilkan catatan draf, sedangkan rekap pengunjung hanya menghitung Jumat yang ditampilkan. Jika suatu Jumat memakai dana dari Jumat sebelumnya, laporan sebelumnya juga perlu ditampilkan agar saldo rekap pengunjung tetap cukup.

Gunakan **Atur infak Jumat** atau klik nominal di pratinjau untuk memperbarui kas. Tombol pengelolaan **Infak Jumat mingguan** pada bar editor menyimpan daftar bulan; **Tambah bulan infak Jumat** membuat bulan berikutnya. Saat bulan baru dibuat, saldo akhir laporan bulan sebelumnya yang sudah ditampilkan disalin sebagai saldo awal. Nilai salinan tetap dapat diperbaiki lewat **Saldo awal bulan** bila ada koreksi; perubahan laporan lama tidak diam-diam menimpa saldo awal bulan yang sudah dibuat. Bulan tanpa laporan sebelumnya dimulai dari nol dan perlu diisi sesuai kas sebenarnya.

Rincian Jumat dan rekap bulan tersimpan pada `content.fridayReports` di dokumen CMS. Angka infak Jumat dicatat terpisah dari total penyaluran laporan program bulanan agar tidak dijumlahkan dua kali. Tidak memerlukan migrasi SQL tambahan. Pengujian perhitungan: `node scripts/test-friday-reports.mjs`.

## Editor visual untuk isi submenu

1. Buka **Isi submenu** dan pilih halaman dari menu **Halaman yang diedit**.
2. Tampilan halaman mengikuti website aslinya. Arahkan kursor atau sentuh teks, foto, maupun tombol yang ingin diubah.
3. Ubah isinya pada panel yang muncul, lalu tekan **Terapkan ke halaman**. Untuk tombol/tautan, tulisan dan alamat tujuannya dapat diubah bersama.
4. Gunakan **Jelajahi** untuk membuka tab, memilih tanggal agenda, berpindah galeri, atau masuk ke detail panduan. Kembali ke **Edit isi** untuk menyunting.
5. Gunakan tombol pengelolaan sesuai halaman, misalnya **Daftar kegiatan**, **Album dokumentasi**, **Takmir & remas**, atau **Laporan per bulan**, untuk menambah dan mengatur item. **Tambah bagian** menyediakan teks, foto, tabel, kartu, dan tombol baru.
6. Tombol panah melengkung membatalkan perubahan terakhir. **Perbesar** membuka area kerja yang lebih luas. Tampilan ponsel dipilih otomatis pada layar kecil dan tetap bisa diubah melalui tombol perangkat.
7. Setelah sesuai, **Simpan draf** atau **Terbitkan** melalui bar atas backoffice. Saat area kerja diperbesar, tutup layar penuh untuk kembali ke tombol simpan/publikasi.

Kode field seperti `teks_02` tidak ditampilkan pada alur ini. Perubahan tetap memakai penyimpanan dan hak akses CMS yang sama; tidak perlu migrasi SQL tambahan untuk editor visual. Jadwal otomatis, hasil kalkulator, dan nilai ringkasan stok tetap berasal dari sistemnya masing-masing.

### Membuat panduan, doa, dan sholawat dengan bentuk poster

Buka **Isi submenu → Panduan doa & salat → Panduan, doa & sholawat → Tambah panduan**. Kerangka poster langsung dibuka sebagai draf dengan satu langkah dan satu kotak bacaan kosong. Klik judul, pengantar, langkah, atau kolom bacaan di poster, isi pada panel kanan, lalu **Terapkan ke halaman** seperti mengedit panduan bawaan.

Gunakan **Tambah langkah** untuk satu langkah atau paragraf penjelasan, dan **Tambah bacaan** untuk kotak doa berikutnya. Setiap bacaan memiliki **judul, Arab, latin, arti, dan catatan** sendiri. Letakkan teks Arab pada kolom Arab agar ditampilkan besar dari kanan ke kiri; jangan menempel seluruh artikel beserta bacaan ke satu langkah. **Susun panduan** membuka formulir khusus untuk mengganti kategori, mengurutkan/menghapus langkah dan bacaan, serta mengisi sumber rujukan. Sumber dan catatan juga dapat diklik langsung di poster. Kolom kosong hanya menjadi petunjuk dalam editor dan tidak ditampilkan kepada pengunjung.

Untuk memakai susunan panduan lama sebagai contoh, pilih **Duplikat** pada daftar panduan. Salinan mendapat nomor/alamat baru; perubahan tidak mengubah panduan asli. Panduan yang sudah dibuat sebelumnya tetap tersedia dan dapat dilengkapi bacaan melalui **Susun panduan**. Setelah selesai, **Simpan draf**, lalu **Terbitkan**. Fitur memakai dokumen CMS yang sama dan tidak memerlukan migrasi SQL baru.

## Mengedit seluruh submenu

- **Isi submenu**: teks/foto sejarah, fasilitas, teks/panduan zakat, paket qurban, agenda lintas bulan dan poster, album foto/video, takmir/remas dan foto kelompok, pemateri khutbah, jeda iqamah, rekening/QRIS, laporan bulanan/foto, kontak/peta, kalender hari besar, dan materi panduan salat/doa/sholawat. Struktur bagan dipertahankan; nama anggota dan judul bidang bisa diedit.
- **Halaman & layout → Pilih halaman** mencakup semua submenu Tentang, Jadwal salat, Program, Kegiatan, dan Kontak.
- Pilih **Desain bawaan + blok tambahan** untuk mempertahankan halaman lama dan menambahkan konten.
- Pilih **Ganti isi halaman dengan editor** untuk mengubah judul, pengantar, sampul, dan seluruh susunan isi. Ini mengganti isi bawaan halaman tersebut. Susun teks, gambar, tabel, kartu/ikon, tombol, garis, atau **Modul interaktif**. Modul mempertahankan fitur seperti kalkulator zakat, kalender agenda, galeri, jadwal salat, panduan, bagan, dan laporan dalam layout yang baru.
- Untuk submenu yang sebelumnya berupa tautan bagian beranda, sekarang tersedia halaman tersendiri: visi/misi, pendidikan, sosial, berita, kalender, kontak pengurus, aspirasi, dan konsultasi. Pengurus dapat mengisi kontennya melalui editor; informasi yang belum disediakan tidak dibuat seolah sudah resmi.
- **Simpan draf** tidak mengubah publik. **Pratinjau** dari Halaman & layout menampilkan halaman terpilih dalam desktop/mobile. **Terbitkan** menerapkan perubahan. Riwayat bisa dipulihkan ke draf.
- Gambar publik diunggah melalui Pustaka media (PNG/JPG/WebP/GIF maksimal 5 MB). Video galeri memakai URL HTTPS. HTML/JavaScript bebas dan perubahan skema database tidak tersedia dalam editor.
- Jadwal azan tetap berasal dari API jadwal yang sudah digunakan website. Informasi iqamah baru ditampilkan setelah diaktifkan melalui editor. Pengaturan ini mengatur jeda setelah azan; sesuaikan dengan ketetapan takmir sebelum menerbitkan.
- Periode laporan menggunakan format `YYYY-MM`; isi nominal dan dokumentasi, lalu aktifkan **Tampilkan laporan periode ini** dan terbitkan. Nominal kosong tidak disamarkan sebagai laporan resmi.
- Tabel editor adalah tabel konten. Data penerima/tim diinput melalui menu operasional, bukan tabel konten publik.

## Alur zakat dan qurban

Buka **Kontrol zakat** atau **Kontrol qurban** di backoffice. Tautan `/panitia/stok/zakat` dan `/panitia/stok/qurban` juga memakai login yang sama.

1. **Data penerima**: tambah nama, alamat, jumlah keluarga, profil/kebutuhan dan foto rumah. Profil zakat dan qurban terpisah. Data bisa diedit atau dinonaktifkan; riwayat tetap disimpan.
2. **Tim & pengantar**: tambah kelompok remas, wilayah, nama petugas, nomor kontak dan timnya. Daftar tim/petugas dapat dipakai kedua program.
3. **Penerimaan & stok**: zakat dipisah fitrah/mal; qurban mencatat sapi/kambing beserta jumlah ekor. Masukkan kantong yang siap salur. Untuk hewan belum disembelih, isi 0 kantong, lalu gunakan **Tambahkan hasil kemasan** setelah dikemas.
4. **Penyaluran → Serahkan kantong kepada tim**: pilih penerimaan, tim, petugas dan jumlah. Kantong berpindah dari stok di masjid menjadi dibawa tim.
5. **Konfirmasi diterima warga**: pilih alokasi tim, penerima terdata, jumlah diterima dan catatan. Tahap ini menambah angka tersalurkan di halaman publik.
6. **Tutup / kembalikan sisa** mengakhiri alokasi dan mengembalikan kantong yang belum dibagikan ke stok masjid. Alokasi tertutup tidak dapat dipakai lagi.

Perhitungan: **kantong disiapkan = sisa di masjid + dibawa tim + diterima warga**. Fungsi database mengunci baris stok/alokasi saat transaksi dan menolak jumlah melebihi sisa. Jenis penerimaan dan penerima lintas program juga ditolak. Riwayat operasional tidak dihapus dari UI.

Ringkasan publik pada halaman zakat/qurban memuat total kantong dan jumlah penerima terlayani. Identitas penerima/petugas tidak diterbitkan. Ringkasan dimuat saat halaman dibuka, tab aktif kembali, dan setiap 60 detik.

## Penyimpanan dan data lama

- `cms_sites` adalah konfigurasi publik. `cms_drafts` dan `cms_versions` hanya untuk super admin.
- Bucket **cms-media** bersifat publik: logo, poster, foto kegiatan, sampul, QRIS. Jangan mengunggah foto rumah ke pustaka ini.
- `aid_*` menyimpan data operasional privat. Bucket **aid-private** menyimpan foto rumah; URL sementara untuk melihat foto berlaku 5 menit dan hanya dibuat setelah otorisasi anggota aktif.
- Data CMS lokal dapat diekspor melalui Integrasi Supabase sebelum konfigurasi cloud dipasang, lalu diimpor oleh super admin. Unggah ulang gambar lokal agar memakai Storage online.
- Catatan stok demo lama pada key browser `nurul-iman-inventory-demo-v1` tidak dihapus dan tidak otomatis diunggah. Catatan lama belum memiliki relasi penerimaan → tim → penerima yang diperlukan sistem baru; salin ulang catatan yang sudah diverifikasi melalui formulir baru. Anda dapat mencadangkan JSON lama dari browser asal sebelum migrasi. Jangan menyalinnya ke blok CMS publik.
- Akses anggota yang dinonaktifkan ditolak langsung oleh database/API. Layar yang sudah terbuka memeriksa keanggotaan kembali saat fokus atau maksimal 60 detik; hasil operasi berikutnya mengikuti status akses terbaru.

## Verifikasi setelah terhubung

1. Pengunjung anonim tidak bisa membuka kontrol stok atau membaca tabel `aid_*`, draf dan riwayat CMS.
2. Admin anggota hanya dapat mencatat pengantaran timnya; tidak dapat mengubah stok/penerima/alokasi, menerbitkan CMS, atau membuat akun.
3. Super admin dapat membuat anggota, menyimpan draf dan menerbitkan perubahan.
4. Uji satu alur: siapkan 20 kantong, alokasikan 12 ke tim, serahkan 7 ke penerima, tutup alokasi. Hasilnya sisa masjid 13, dibawa tim 0, diterima warga 7.
5. Lihat ringkasan publik dari browser lain. Pastikan hanya total yang terlihat dan foto rumah tidak memiliki public URL.
6. Uji menonaktifkan anggota, lalu pastikan operasi anggota ditolak.

Pengujian lokal kode:

```powershell
npm.cmd install --prefix .test-tools --no-package-lock --ignore-scripts @electric-sql/pglite
node scripts/test-backoffice.mjs
node scripts/test-admin-api.mjs
npm.cmd run build
```

Tes database memakai PostgreSQL lokal PGlite dengan skema Auth/Storage simulasi; tes API memakai simulasi SDK. Ini tidak menggantikan verifikasi Auth, Storage dan RLS pada proyek Supabase Anda. `.test-tools` tidak masuk Git.

## Lokasi kode

| Bagian | File |
| --- | --- |
| Katalog semua submenu | `lib/cms/catalog.ts` |
| Data awal modul | `lib/cms/content-defaults.ts` |
| Model/validasi konten | `lib/cms/model.ts` |
| Editor halaman & publikasi | `app/backoffice/workspace.tsx` |
| Editor data submenu | `app/backoffice/content-editor.tsx` |
| Login dan peran | `app/backoffice/access.tsx` |
| Pengelolaan akun server | `app/api/backoffice/users/route.ts` |
| Operasional panitia | `app/backoffice/aid-workspace.tsx` |
| Perhitungan/pengambilan data | `lib/aid/model.ts`, `lib/aid/repository.ts` |
| Migrasi, transaksi dan policy | `supabase/schema.sql`, `supabase/backoffice-v2.sql` |

Rujukan resmi: [Admin createUser](https://supabase.com/docs/reference/javascript/auth-admin-createuser), [Auth Admin API](https://supabase.com/docs/reference/javascript/admin-api), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage privat dan URL sementara](https://supabase.com/docs/guides/storage/buckets/fundamentals).



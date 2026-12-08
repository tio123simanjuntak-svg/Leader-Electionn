# LEARN – Web Pembelajaran Interaktif Leader Election

Website pembelajaran untuk mempelajari dan menyimulasikan algoritma Bully, Ring (varian daftar ID satu arah yang dijelaskan dalam Bab II), dan Raft pada node virtual di dalam browser.

## Ruang lingkup implementasi

- Node merupakan proses virtual dalam satu browser, bukan komputer fisik atau klaster jaringan nyata.
- Bully menggunakan pesan `ELECTION`, `OK/ANSWER`, dan `COORDINATOR`; proses aktif dengan ID tertinggi menjadi coordinator.
- Ring menggunakan satu arah successor. Pesan `ELECTION` membawa daftar ID proses aktif yang dikunjungi, kembali ke penginisiasi, lalu ID tertinggi dalam daftar diumumkan melalui `COORDINATOR`. Node mati dilewati.
- Raft menampilkan `Follower`, `Candidate`, `Leader`, `currentTerm`, satu suara per server per term, `RequestVote`, mayoritas `floor(N/2)+1`, split vote, dan `AppendEntries/heartbeat`. Implementasi ini tidak mencakup replikasi log penuh atau joint consensus.
- Penambahan node memperbarui konfigurasi simulasi untuk putaran berikutnya. Ini merupakan model pembelajaran membership dinamis, bukan implementasi joint consensus Raft.
- Metrik jumlah pesan menghitung pesan election/protokol. Heartbeat Raft ditampilkan terpisah. Durasi diukur dari mulai simulasi sampai proses selesai.

## Teknologi yang benar-benar digunakan

- HTML: struktur halaman.
- CSS: tata letak, warna, responsivitas, dan visualisasi.
- JavaScript: navigasi, mesin simulasi, animasi pesan, event log, kontrol node, materi, perbandingan, dan kuis.
- Node.js + Express: REST API untuk status backend, data algoritma, dan riwayat simulasi.
- MySQL: menyimpan katalog algoritma dan ringkasan riwayat simulasi.

Tidak ada kebutuhan React, Flask, atau Streamlit pada paket ini. Backend yang digunakan adalah Express; folder backend sebelumnya yang tidak terintegrasi telah dihilangkan agar tidak menimbulkan kesan ada beberapa backend aktif.

## Menjalankan website

Persyaratan: Node.js 18 atau lebih baru, MySQL 8 (atau MySQL 5.7+ yang mendukung kolom JSON), dan Python 3 untuk server statis frontend.

### 1. Database MySQL

1. Jalankan MySQL.
2. Buka phpMyAdmin atau MySQL client.
3. Impor file `backend/schema.sql`.
4. File tersebut membuat database `ale_database`, tabel `algorithms`, dan tabel `simulation_history`, sekaligus mengisi tiga algoritma.

### 2. Konfigurasi backend

Di terminal, masuk ke folder `backend`:

```bash
cd backend
```

Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_USER`, `DB_PASSWORD`, dan konfigurasi database dengan MySQL lokal.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Linux/Kali:

```bash
cp .env.example .env
npm install
npm start
```

Backend berjalan pada `http://localhost:3000`.

### 3. Menjalankan frontend

Buka terminal kedua pada folder utama `Leader Election`:

```bash
python3 -m http.server 8000
```

Pada Windows jika Python tersedia, perintah yang sama dapat dijalankan. Buka `http://localhost:8000` pada browser.

Simulasi inti berjalan di browser. Backend dan MySQL diperlukan untuk memeriksa koneksi serta menyimpan dan menampilkan riwayat simulasi. Status koneksi ditampilkan pada panel Event Log.

## Cara menggunakan simulasi

1. Buka menu **Simulasi**.
2. Pilih Bully, Ring, atau Raft.
3. Gunakan **Start** untuk menjalankan otomatis, **Step** untuk maju satu tahap, **Pause** untuk jeda, dan **Ulangi/Reset** untuk mengatur ulang langkah.
4. Pilih node pada daftar sebelum menekan **Matikan Node** atau **Pulihkan Node**.
5. Tekan **Tambah Node** untuk menambah ID baru. Perubahan keanggotaan berlaku pada election berikutnya.
6. Atur kecepatan animasi menggunakan slider.
7. Pada Raft, centang **Peragakan split vote Raft** untuk melihat contoh dua kandidat yang tidak memperoleh mayoritas.
8. Amati event log, jumlah pesan, durasi election, heartbeat Raft, term, dan leader yang dihasilkan.

## Pengujian yang tersedia

Pemeriksaan sintaks:

```bash
node --check script.js
node --check backend/server.js
```

Uji asap mesin simulasi:

```bash
node tests-simulation.js
```

Atau dari folder `backend`:

```bash
npm test
```

Uji asap memeriksa skenario Bully ketika N5 mati dan ketika N5 pulih, Ring ketika N6 mati dan ketika anggota baru/pulih ikut putaran berikutnya, Raft yang memperoleh mayoritas, Raft tanpa mayoritas, serta split vote. Pengujian koneksi MySQL dan uji browser pada komputer pengguna tetap harus dilakukan setelah dependensi dan database dipasang.

## Batasan yang harus disebutkan pada laporan

Simulasi ini bersifat deterministik dan menggunakan node virtual. Tidak ada klaim bahwa aplikasi menguji komunikasi jaringan fisik, partisi jaringan kompleks, kegagalan Byzantine, replikasi log Raft penuh, atau joint consensus. Penambahan anggota pada Raft hanya model perubahan konfigurasi simulasi sebelum election berikutnya.


## Panduan menjalankan integrasi Backend dan MySQL

### 1. Siapkan database
1. Jalankan MySQL melalui layanan yang digunakan (misalnya MySQL Workbench atau XAMPP).
2. Buka dan jalankan seluruh isi `backend/schema.sql` pada koneksi MySQL.
3. Pastikan database `ale_database` dan tabel `algorithms` serta `simulation_history` berhasil dibuat.

### 2. Siapkan backend Node.js
Buka terminal VS Code:

```powershell
cd "D:\SEMESTER 5\TA 1\Leader Election\backend"
Copy-Item .env.example .env
```

Edit `backend/.env` sesuai akun MySQL lokal. Isi `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`. Jangan membagikan file `.env` yang berisi password.

```powershell
npm install
npm start
```

Backend berjalan pada `http://127.0.0.1:3000`. Uji endpoint berikut di browser:
- `http://127.0.0.1:3000/`
- `http://127.0.0.1:3000/api/health` — harus menampilkan `status: connected`.
- `http://127.0.0.1:3000/api/algorithms` — harus menampilkan Bully, Ring, dan Raft.
- `http://127.0.0.1:3000/api/simulations` — menampilkan array riwayat (awalnya kosong).

### 3. Jalankan website
Buka terminal VS Code kedua:

```powershell
cd "D:\SEMESTER 5\TA 1\Leader Election"
python -m http.server 8000 --bind 127.0.0.1
```

Buka `http://127.0.0.1:8000/index.html`.

### 4. Uji fitur
1. Pastikan status Backend/MySQL pada panel Log Kejadian berubah menjadi terhubung.
2. Jalankan simulasi Bully sampai selesai; cek pesan berhasil menyimpan riwayat.
3. Periksa Riwayat Simulasi Tersimpan.
4. Refresh halaman; riwayat harus tetap tampil karena diambil dari MySQL.
5. Ulangi pengujian untuk Ring dan Raft.
6. Jika backend tidak aktif, simulasi browser tetap berjalan tetapi riwayat tidak dapat disimpan.

### Endpoint yang tersedia
- `GET /api/health`: status koneksi MySQL.
- `GET /api/algorithms`: katalog algoritma.
- `POST /api/simulations`: menyimpan hasil simulasi dan log kejadian.
- `GET /api/simulations`: daftar 50 riwayat terbaru.
- `GET /api/simulations/:id`: detail satu riwayat termasuk event log.

**Catatan ruang lingkup:** ZIP sumber yang diterima tidak memuat folder `python-dashboard` atau `server.py` Python. Karena itu, paket ini memperbaiki frontend, API Node.js, dan schema MySQL; integrasi dashboard Python belum dapat diubah atau diuji dari arsip ini.

# FlipPlay

## Deskripsi proyek

FlipPlay adalah aplikasi discovery untuk anime, manga, dan drama yang dikembangkan dengan Laravel 12 REST API dan frontend JavaScript murni. Backend menyediakan autentikasi JWT, role user/creator, CRUD media, koleksi pengguna, serta penyimpanan thumbnail publik. Frontend menampilkan katalog publik dan Creator Studio untuk mengelola konten.

## Persyaratan

- Windows PowerShell
- PHP 8.2 atau lebih baru
- Composer 2
- MySQL/MariaDB atau SQLite
- Browser modern
- Visual Studio Code Live Server atau server statis lain

## Instalasi dan konfigurasi

### 1. Instal dependency backend

Buka PowerShell pada folder proyek lalu jalankan:

```powershell
composer install
```

### 2. Buat file konfigurasi

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
php artisan jwt:secret
```

Pastikan `.env` berisi URL aplikasi dan JWT secret:

```text
APP_URL=http://127.0.0.1:8000
JWT_SECRET=<hasil php artisan jwt:secret>
```

### 3. Konfigurasi database

#### Pilihan A: MySQL/MariaDB

Buat database bernama `flipplay`, lalu sesuaikan `.env`:

```text
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=
```

#### Pilihan B: SQLite

Ubah `.env` menjadi:

```text
DB_CONNECTION=sqlite
DB_DATABASE=C:\Users\NamaUser\test1\demoweb4\database\database.sqlite
```

Ganti path di atas dengan path proyek Anda, lalu buat file SQLite:

```powershell
New-Item -ItemType File -Force database\database.sqlite
```

### 4. Migrasi dan data awal

```powershell
php artisan migrate --seed
php artisan storage:link
```

Perintah tersebut membuat tabel, tiga media contoh, akun user demo, akun creator demo, serta tautan storage untuk thumbnail.

### 5. Konfigurasi frontend dan CORS

Frontend menggunakan API base URL di `frontend/js/config.js`:

```text
http://127.0.0.1:8000/api
```

CORS backend hanya mengizinkan origin Live Server pada port `5500`:

- `http://127.0.0.1:5500`
- `http://localhost:5500`

Jika frontend dijalankan pada port lain, tambahkan origin tersebut pada `config/cors.php`.

## Menjalankan proyek

### Jalankan backend

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

Backend tersedia pada `http://127.0.0.1:8000` dan API pada `http://127.0.0.1:8000/api`.

### Jalankan frontend

Buka folder `frontend` dengan Visual Studio Code, klik kanan `index.html`, lalu pilih **Open with Live Server**. Pastikan Live Server menggunakan port `5500`.

Alamat utama:

- `http://127.0.0.1:5500/index.html`
- `http://127.0.0.1:5500/login.html`
- `http://127.0.0.1:5500/register.html`
- `http://127.0.0.1:5500/studio.html`

## Akun demo

| Role | Email | Password |
| --- | --- | --- |
| user | `dru@example.test` | `password` |
| creator | `creator@flipplay.test` | `11223344` |

Akun creator dibuat melalui `CreatorSeeder`. Register publik selalu menghasilkan role `user`; role creator tidak dapat dibuat dari halaman register.

## Fitur dan cara penggunaan

### 1. Katalog media publik

- Buka `index.html` tanpa login.
- Halaman mengambil data dari `GET /api/media`.
- Konten pertama ditampilkan sebagai featured content.
- Semua media ditampilkan pada bagian Explore dengan judul, tipe, genre, tahun, rating, dan thumbnail bila tersedia.
- Tombol **Explore sekarang** menggulir ke bagian katalog.

### 2. Registrasi akun user

- Buka `register.html`.
- Isi nama, email, dan password minimal 8 karakter.
- Tekan **Daftar**.
- Registrasi berhasil mengarahkan ke halaman login.
- Register publik selalu membuat akun dengan role `user`.

### 3. Login dan sesi JWT

- Buka `login.html`.
- Masukkan email dan password.
- Login berhasil menyimpan JWT dan role pada `localStorage` lalu kembali ke beranda.
- Navigasi menampilkan **Creator Studio** hanya untuk role creator.
- Jika token kedaluwarsa atau invalid, frontend menghapus sesi dan mengarahkan kembali ke login.

### 4. Logout

- Tekan **Logout** pada navigasi beranda.
- Frontend memanggil `POST /api/auth/logout`, kemudian menghapus token dan role dari `localStorage`.

### 5. Creator Studio

- Login menggunakan akun creator.
- Buka **Creator Studio** pada navigasi atau `studio.html`.
- Halaman memanggil `GET /api/creator/media` dan hanya dapat dibuka oleh role creator.
- Untuk menambah konten, isi judul, tipe, genre, tahun, rating, episodes/studio atau chapters/author atau country sesuai tipe, lalu pilih thumbnail opsional.
- Tekan **Tambah konten**. Thumbnail harus berupa JPG/JPEG/PNG/WebP dengan ukuran maksimum 10 MB.
- Konten baru langsung muncul pada daftar studio.
- Untuk menghapus konten, tekan **Hapus** pada kartu konten lalu konfirmasi.
- Frontend studio saat ini mendukung tambah dan hapus. Update media tersedia pada API melalui `PUT/PATCH /api/creator/media/{media}`.

### 6. CRUD media publik melalui API

- `GET /api/media` menampilkan semua media dan dapat difilter dengan query `?title=...`.
- `POST /api/media` membuat media publik.
- `GET /api/media/{media}` menampilkan satu media.
- `PUT/PATCH /api/media/{media}` memperbarui media.
- `DELETE /api/media/{media}` menghapus media.
- Route publik ini digunakan untuk kebutuhan Modul 4/API. Untuk pengelolaan creator yang dilindungi JWT dan RBAC, gunakan route `/api/creator/media`.

### 7. Koleksi pengguna melalui API

- `GET /api/users/{user}/collection` menampilkan media dalam koleksi user.
- `POST /api/users/{user}/collection` dengan body `{"media_id": <id>}` menambahkan media.
- `DELETE /api/users/{user}/collection/{media}` menghapus media dari koleksi.
- Fitur ini telah diimplementasikan pada backend, tetapi belum memiliki halaman frontend khusus.

### 8. Endpoint user dan autentikasi

- `POST /api/auth/register` membuat akun user.
- `POST /api/auth/login` menghasilkan JWT.
- `GET /api/auth/me` menampilkan akun aktif dan membutuhkan JWT.
- `POST /api/auth/logout` mencabut/menutup sesi JWT.
- `GET /api/users`, `POST /api/users`, dan `GET /api/users/{user}` tersedia pada route publik.

### 9. Thumbnail publik

- Thumbnail creator disimpan pada disk public dalam folder `thumbnails`.
- `php artisan storage:link` membuat URL publik melalui `/storage/thumbnails/...`.
- Respons media menyertakan `thumbnail_url` untuk ditampilkan frontend.

## Dokumentasi API dan Postman

- Dokumentasi endpoint utama tersedia di [API.md](API.md).
- Import collection Postman pada `postman/FlipPlay_Modul6.postman_collection.json` untuk menguji autentikasi, role, media, dan Creator Studio.
- Collection Modul 4/5 juga tersedia pada folder `postman` bila diperlukan.

## Pengujian backend

```powershell
php artisan test
```

## Struktur penting

- `app/Http/Controllers/AuthController.php`: register, login, me, logout.
- `app/Http/Controllers/Creator/MediaController.php`: CRUD creator dengan JWT/RBAC.
- `app/Http/Controllers/Api/MediaController.php`: CRUD media publik.
- `app/Http/Controllers/Api/UserCollectionController.php`: koleksi media user.
- `routes/api.php`: daftar route API.
- `frontend/index.html`: katalog publik.
- `frontend/studio.html`: Creator Studio.
- `frontend/js/config.js`: base URL API.

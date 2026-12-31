# FlipPlay API

Base URL: `http://127.0.0.1:8000/api`

Semua request disarankan memakai header `Accept: application/json`. Route protected memakai header `Authorization: Bearer <token>`.

## Autentikasi

| Method | Endpoint | Auth | Role | Request | Response |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/register` | Public | - | `name`, `email`, `password` | 201: `message`, `user` |
| POST | `/auth/login` | Public | - | `email`, `password` | 200: `message`, `user`, `token` |
| GET | `/auth/me` | JWT | User/Creator | Tidak ada | 200: `user` |
| POST | `/auth/logout` | JWT | User/Creator | Tidak ada | 200: `message` |

## Media publik Modul 4

| Method | Endpoint | Auth | Role | Request | Response |
| --- | --- | --- | --- | --- | --- |
| GET | `/media` | Public | - | Query `title` opsional | Resource collection `data[]` |
| POST | `/media` | Public | - | Field Media | 201: `data` |
| GET | `/media/{media}` | Public | - | Tidak ada | 200: `data` |
| PUT/PATCH | `/media/{media}` | Public | - | Field Media opsional | 200: `data` |
| DELETE | `/media/{media}` | Public | - | Tidak ada | 204 |

## Creator Studio

| Method | Endpoint | Auth | Role | Request | Response |
| --- | --- | --- | --- | --- | --- |
| GET | `/creator/media` | JWT | Creator | Query `title` opsional | Resource collection `data[]` |
| POST | `/creator/media` | JWT | Creator | Field Media dan `thumbnail` FormData | 201: `data` |
| GET | `/creator/media/{media}` | JWT | Creator | Tidak ada | 200: `data` |
| PUT/PATCH | `/creator/media/{media}` | JWT | Creator | Field Media dan `thumbnail` | 200: `data` |
| DELETE | `/creator/media/{media}` | JWT | Creator | Tidak ada | 200: `message` |

## Field Media

Wajib pada create:

- `title`: string, maksimum 255 karakter
- `type`: `anime`, `manga`, atau `drama`
- `genre`: string, maksimum 100 karakter
- `year`: integer dari 1900 sampai tahun sekarang ditambah satu

Opsional:

- `rating`: numeric 0 sampai 10
- `episodes`: integer minimum 1
- `studio`: string maksimum 255 karakter
- `chapters`: integer minimum 1
- `author`: string maksimum 255 karakter
- `country`: string maksimum 100 karakter
- `thumbnail`: gambar `jpg`, `jpeg`, `png`, atau `webp`, maksimum 10 MB

`thumbnail` disimpan pada disk public. Respons menyertakan:

- `thumbnail`: path storage, contoh `thumbnails/file.png`
- `thumbnail_url`: URL publik, contoh `http://127.0.0.1:8000/storage/thumbnails/file.png`

## Status code

- `200`: Request berhasil.
- `201`: Resource berhasil dibuat.
- `204`: Media berhasil dihapus pada route publik Modul 4.
- `401`: Token tidak ada, invalid, expired, atau sudah logout.
- `403`: Role tidak memiliki izin.
- `404`: Media tidak ditemukan.
- `422`: Validasi Form Request gagal.
